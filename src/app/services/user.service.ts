import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { User } from '../models/user.model';

/**
 * UserService — Core state management for users.
 *
 * Uses RxJS BehaviorSubject as a reactive store:
 * - BehaviorSubject holds the current value and emits it to new subscribers immediately.
 * - Exposes users$ as a read-only Observable so consumers cannot call .next() directly.
 * - addUser() ensures immutability by spreading the existing array into a new one,
 *   preventing mutations of the original reference.
 *
 * This pattern is a lightweight alternative to NgRx for simple state management,
 * and is a common Angular interview topic.
 */
@Injectable({
  providedIn: 'root'
})
export class UserService {

  /** Private BehaviorSubject holding the users array. Initial value is an empty array. */
  private usersSubject = new BehaviorSubject<User[]>([]);

  /** Public read-only Observable for components to subscribe to. */
  users$: Observable<User[]> = this.usersSubject.asObservable();

  /**
   * Adds a new user to the store immutably.
   * Uses the spread operator to create a new array reference,
   * which triggers change detection in Angular and emits to all subscribers.
   */
  addUser(user: User): void {
    const currentUsers = this.usersSubject.getValue();
    this.usersSubject.next([...currentUsers, user]);
  }

  /**
   * Returns a snapshot of the current users array.
   * Useful for synchronous access (e.g., chart data computation).
   */
  getUsers(): User[] {
    return this.usersSubject.getValue();
  }
}
