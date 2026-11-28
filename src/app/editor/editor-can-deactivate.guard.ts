import { CanDeactivateFn } from '@angular/router';
import { EditorComponent } from './pages/editor/editor.component';

export const editorCanDeactivateGuard: CanDeactivateFn<EditorComponent> = (
    component,
) => component.canDeactivate();
