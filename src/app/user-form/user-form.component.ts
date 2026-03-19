import { Component, EventEmitter, Output } from '@angular/core';
import { User } from '../models/user.model';

/**
 * UserFormComponent — Modal form for adding new users.
 *
 * Architecture:
 * - Uses Angular template-driven forms (FormsModule) for simplicity.
 * - Communicates with parent via @Output() EventEmitters (unidirectional data flow).
 * - Does NOT inject UserService directly — the parent (Dashboard) handles that,
 *   keeping this component reusable and decoupled.
 *
 * Lazy Loading Note (Angular 14):
 * - Angular 14 uses NgModule-based lazy loading via the router (loadChildren).
 * - For modal components (not routed), true route-based lazy loading doesn't apply.
 * - Instead, we simulate lazy loading by placing this component in its own module
 *   (UserFormModule), which could be dynamically imported if needed.
 * - Route-based lazy loading splits code at the route level; modal lazy loading
 *   would require dynamic component creation with ViewContainerRef or dynamic imports.
 */
@Component({
  selector: 'app-user-form',
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.css']
})
export class UserFormComponent {

  /** Emits the new user object when the form is submitted successfully. */
  @Output() userAdded = new EventEmitter<User>();

  /** Emits when the modal should close (cancel or after submission). */
  @Output() close = new EventEmitter<void>();

  /** Form model bound via [(ngModel)] — template-driven approach. */
  name = '';
  email = '';
  role: 'Admin' | 'Editor' | 'Viewer' = 'Viewer';

  /** Available roles for the dropdown. */
  roles: Array<'Admin' | 'Editor' | 'Viewer'> = ['Admin', 'Editor', 'Viewer'];

  /** Tracks whether form submission was attempted (for showing validation messages). */
  submitted = false;

  /**
   * Validates email format using a standard regex pattern.
   * This is intentionally kept simple — a production app might use
   * Angular's built-in Validators.email or a more comprehensive regex.
   */
  get isEmailValid(): boolean {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailPattern.test(this.email);
  }

  /** True when all fields pass validation. */
  get isFormValid(): boolean {
    return this.name.trim().length > 0 && this.isEmailValid && this.role.length > 0;
  }

  /**
   * Handles form submission.
   * Only emits the user if validation passes.
   */
  onSubmit(): void {
    this.submitted = true;

    if (!this.isFormValid) {
      return;
    }

    const newUser: User = {
      name: this.name.trim(),
      email: this.email.trim(),
      role: this.role
    };

    this.userAdded.emit(newUser);
    this.resetForm();
    this.close.emit();
  }

  /** Closes the modal without submitting. */
  onCancel(): void {
    this.resetForm();
    this.close.emit();
  }

  /** Resets form fields to initial state. */
  private resetForm(): void {
    this.name = '';
    this.email = '';
    this.role = 'Viewer';
    this.submitted = false;
  }
}
