import {
    Component,
    EventEmitter,
    Input,
    OnChanges,
    OnInit,
    Output,
    SimpleChanges,
} from '@angular/core';
import type * as ace from 'ace-builds';
import { BehaviorSubject } from 'rxjs';
import { ThemeService } from 'src/app/services/theme/theme.service';
import { HunterLanguage, templates } from 'src/environments/environment';
import { faEye } from '@fortawesome/free-solid-svg-icons';

@Component({
    selector: 'code-editor',
    templateUrl: './code-editor.component.html',
    styleUrls: ['./code-editor.component.scss'],
})
export class CodeEditorComponent implements OnInit, OnChanges {
    editor!: ace.Ace.Editor;
    emittedChanges = false;

    created_at = new Date().getTime();

    editorInitialized = new BehaviorSubject<boolean>(false);
    eyeIcon = faEye;

    @Output() fetchLastSubmission = new EventEmitter<void>();

    @Input() editorClass: string = '';
    @Input() editable: boolean = true;
    @Input() solutionAvailable: boolean = false;
    @Output() viewSolution = new EventEmitter<void>();
    @Input() languageSelected: HunterLanguage = 'cpp';
    @Output() languageSelectedChange = new EventEmitter<HunterLanguage>();

    @Output() codeChange = new EventEmitter<string>();
    @Input() code: string = '';

    @Input() json_mode: boolean = false;

    constructor(private themeService: ThemeService) {}

    ngOnInit(): void {
        this.initEditor();

        this.themeService.theme$.subscribe((theme) => {
            if (this.themeService.getTheme() === 'dark') {
                this.editor?.setTheme('ace/theme/twilight');
            } else {
                this.editor?.setTheme('');
            }
        });
    }

    ngOnChanges(changes: SimpleChanges): void {
        if ('editorClass' in changes && this.editor) {
            this.editor.unsetStyle(changes['editorClass']?.previousValue);
            this.editor.setStyle(this.editorClass);
            return;
        }
        if (this.editor?.getValue() === this.code) {
            this.emittedChanges = false;
            return;
        }

        if (!this.editor) {
            this.editorInitialized.subscribe((val) => {
                if (val) {
                    this.editor.setValue(this.code, 1);
                    this._updateEditorMode();
                    this.editorInitialized.unsubscribe();
                }
            });

            return;
        }

        this.editor.setValue(this.code, 1);
        this._updateEditorMode();
    }

    initEditor() {
        setTimeout(async () => {
            const ace = await import('ace-builds');
            const el = document.getElementById(`editor-${this.created_at}`);
            if (!el) return;

            ace.config.set('basePath', 'assets/');
            this.editor = ace.edit(el);
            this.editor.setReadOnly(!this.editable);

            if (this.themeService.getTheme() === 'dark') {
                this.editor.setTheme('ace/theme/twilight');
            } else {
                this.editor.setTheme('');
            }

            this.editor.session.setMode(
                this.json_mode ? 'ace/mode/json' : 'ace/mode/c_cpp',
            );
            this.editor.setStyle(this.editorClass);

            this.editor.on('change', (delta) => {
                this.emittedChanges = true;
                this.codeChange.emit(this.editor.getValue());
            });

            this.editorInitialized.next(true);
        });
    }

    loadTemplate() {
        this.editor.setValue(
            templates[this.languageSelected as HunterLanguage],
        );
    }

    _updateEditorMode() {
        if (this.json_mode) {
            this.editor.session.setMode('ace/mode/json');
            return;
        }

        const modeMap: { [key in HunterLanguage]: string } = {
            c: 'ace/mode/c_cpp',
            cpp: 'ace/mode/c_cpp',
            py: 'ace/mode/python',
            js: 'ace/mode/javascript',
            ts: 'ace/mode/typescript',
            go: 'ace/mode/golang',
            java: 'ace/mode/java',
        };

        const mode = modeMap[this.languageSelected];
        if (mode) {
            this.editor.session.setMode(mode);
        }
    }

    updateEditorMode(lang: string) {
        this.languageSelected = lang as HunterLanguage;
        this.languageSelectedChange.emit(this.languageSelected);

        this._updateEditorMode();
    }
}
