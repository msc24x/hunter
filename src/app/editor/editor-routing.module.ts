import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EditorMenuComponent } from './pages/editor-menu/editor-menu.component';
import { EditorComponent } from './pages/editor/editor.component';
import { InsightsComponent } from './pages/insights/insights.component';
import { editorCanDeactivateGuard } from './editor-can-deactivate.guard';
const routes: Routes = [
    {
        'path': 'workbench',
        'component': EditorMenuComponent,
    },
    {
        'path': ':competition_id',
        'component': EditorComponent,
        'canDeactivate': [editorCanDeactivateGuard],
    },
    {
        'path': ':competition_id/data/:tab',
        'component': InsightsComponent,
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class EditorRoutingModule {}
