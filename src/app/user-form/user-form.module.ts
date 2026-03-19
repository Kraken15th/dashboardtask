import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserFormComponent } from './user-form.component';

/**
 * UserFormModule — Feature module encapsulating the user form component.
 *
 * Why a separate module?
 * - In Angular 14 (NgModule-based architecture), lazy loading is done at the module level.
 * - Route-based lazy loading uses `loadChildren` to split a feature module into its own bundle.
 * - For modal components (which are NOT routed), we encapsulate them in a feature module
 *   to maintain the same organizational pattern. While the modal itself isn't loaded via
 *   the router, having it in its own module enables future optimization (e.g., dynamic
 *   import of the module in a ViewContainerRef-based approach).
 * - This is different from standalone components (Angular 15+) where individual components
 *   can be lazy-loaded without a wrapping module.
 */
@NgModule({
  declarations: [UserFormComponent],
  imports: [CommonModule, FormsModule],
  exports: [UserFormComponent]
})
export class UserFormModule {}
