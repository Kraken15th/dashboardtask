import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { Subscription } from 'rxjs';
import { UserService } from '../../services/user.service';
import { User } from '../../models/user.model';

/**
 * UserDashboardComponent — Main dashboard view.
 *
 * Responsibilities:
 * 1. Displays a table of users (subscribed reactively via users$).
 * 2. Manages the modal open/close state for the user form.
 * 3. Renders a Chart.js pie chart showing role distribution.
 *
 * Key Architectural Decisions:
 * - Chart.js is lazy-loaded via dynamic import (`await import('chart.js/auto')`)
 *   to reduce the initial bundle size. This is the recommended approach for heavy
 *   third-party libraries.
 * - The chart instance is reused — on data changes, we call chart.update() instead
 *   of destroying and recreating the chart. This prevents memory leaks and flickering.
 * - The Subscription is stored and unsubscribed in ngOnDestroy to prevent memory leaks.
 */
@Component({
  selector: 'app-user-dashboard',
  templateUrl: './user-dashboard.component.html',
  styleUrls: ['./user-dashboard.component.scss']
})
export class UserDashboardComponent implements OnInit, OnDestroy {

  /** Local copy of users, updated via subscription. */
  users: User[] = [];

  /** Controls modal visibility. */
  isModalOpen = false;

  /** Filter text for search functionality (Bonus). */
  filterText = '';

  /** Reference to the canvas element for Chart.js. */
  @ViewChild('roleChart', { static: false }) chartCanvas!: ElementRef<HTMLCanvasElement>;

  /** Holds the Chart.js instance for updating (not recreating). */
  private chartInstance: any = null; // eslint-disable-line @typescript-eslint/no-explicit-any

  /** Subscription handle for cleanup in ngOnDestroy. */
  private usersSub!: Subscription;

  /** Flag indicating if Chart.js library has been loaded. */
  private chartJsLoaded = false;

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    /**
     * Subscribe to the users$ observable from UserService.
     * Every time a user is added, this callback fires with the new array,
     * triggering UI updates for both the table and the chart.
     */
    this.usersSub = this.userService.users$.subscribe(users => {
      this.users = users;
      this.updateChart();
    });
  }

  ngOnDestroy(): void {
    /** Clean up subscription to prevent memory leaks. */
    if (this.usersSub) {
      this.usersSub.unsubscribe();
    }
    /** Destroy chart instance to release canvas resources. */
    if (this.chartInstance) {
      this.chartInstance.destroy();
    }
  }

  // ─── Modal Controls ────────────────────────────────────────

  openForm(): void {
    this.isModalOpen = true;
  }

  closeForm(): void {
    this.isModalOpen = false;
  }

  /**
   * Called when the user-form emits a new user.
   * Delegates to UserService which updates the BehaviorSubject,
   * which in turn triggers the subscription above.
   */
  onUserAdded(user: User): void {
    this.userService.addUser(user);
    this.isModalOpen = false;
  }

  // ─── Filtering (Bonus) ────────────────────────────────────

  /** Returns users filtered by the search text across name, email, and role. */
  get filteredUsers(): User[] {
    if (!this.filterText.trim()) {
      return this.users;
    }
    const term = this.filterText.toLowerCase();
    return this.users.filter(user =>
      user.name.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term) ||
      user.role.toLowerCase().includes(term)
    );
  }

  // ─── Chart.js (Lazy Loaded) ─────────────────────────────────

  /**
   * Helper function to compute role counts from the users array.
   * Returns an object with Admin, Editor, and Viewer counts.
   */
  private getRoleCounts(users: User[]): { Admin: number; Editor: number; Viewer: number } {
    return users.reduce(
      (acc, user) => {
        acc[user.role]++;
        return acc;
      },
      { Admin: 0, Editor: 0, Viewer: 0 }
    );
  }

  /**
   * Updates (or creates) the pie chart.
   *
   * Lazy Loading Strategy:
   * - Chart.js is NOT imported at the top of this file.
   * - Instead, it's dynamically imported the first time updateChart() is called.
   * - This means Chart.js code is split into a separate chunk by Webpack
   *   and only downloaded when the user actually needs it.
   * - Subsequent calls skip the import and reuse the existing chart instance,
   *   just calling chart.update() with new data.
   */
  private async updateChart(): Promise<void> {
    // Wait for the ViewChild canvas to be available
    if (!this.chartCanvas) {
      // Canvas not rendered yet — retry after a tick
      setTimeout(() => this.updateChart(), 50);
      return;
    }

    const roleCounts = this.getRoleCounts(this.users);
    const labels = ['Admin', 'Editor', 'Viewer'];
    const data = [roleCounts.Admin, roleCounts.Editor, roleCounts.Viewer];

    // If chart already exists, just update its data (no recreation)
    if (this.chartInstance) {
      this.chartInstance.data.datasets[0].data = data;
      this.chartInstance.update();
      return;
    }

    /**
     * LAZY LOADING: Dynamic import of Chart.js.
     * The `import('chart.js/auto')` expression tells Webpack to create a
     * separate chunk for chart.js. It's only loaded on the first call.
     */
    if (!this.chartJsLoaded) {
      const chartModule = await import('chart.js/auto');
      this.chartJsLoaded = true;

      // chart.js/auto registers everything globally, we access Chart from the default export
      const Chart = chartModule.default;

      const ctx = this.chartCanvas.nativeElement.getContext('2d');
      if (!ctx) return;

      this.chartInstance = new Chart(ctx, {
        type: 'pie',
        data: {
          labels: labels,
          datasets: [{
            label: 'Users by Role',
            data: data,
            backgroundColor: [
              '#1c4980', // Admin — primary blue
              '#2e7d32', // Editor — green
              '#e65100', // Viewer — orange
            ],
            borderColor: '#ffffff',
            borderWidth: 2,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                padding: 16,
                font: {
                  size: 13,
                  family: 'Arial, sans-serif'
                },
                color: '#383838'
              }
            },
            title: {
              display: true,
              text: 'Users by Role',
              font: {
                size: 16,
                weight: 'bold',
                family: 'Arial, sans-serif'
              },
              color: '#383838',
              padding: {
                bottom: 16
              }
            }
          },
          animation: {
            animateRotate: true,
            animateScale: true
          }
        }
      });
    }
  }
}