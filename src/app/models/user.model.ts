/**
 * User interface — defines the shape of a user object
 * throughout the application. Provides strong typing and
 * ensures consistency across service, dashboard, and form.
 */
export interface User {
  name: string;
  email: string;
  role: 'Admin' | 'Editor' | 'Viewer';
}
