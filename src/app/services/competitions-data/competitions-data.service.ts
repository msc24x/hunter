import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
    apiEndpoints,
    CompetitionInfo,
    CompetitionInvite,
    HunterExecutable,
    MaterialInfo,
    QuestionInfo,
} from 'src/environments/environment';
import { AuthService } from '../auth/auth.service';
import { format } from 'src/app/utils/utils';

@Injectable({
    providedIn: 'root',
})
export class CompetitionsDataService {
    private importSchemaCache: any = null;

    constructor(
        private authService: AuthService,
        private http: HttpClient,
    ) {}

    deleteCompetition(id: number) {
        return this.http.delete(apiEndpoints.competition + '/' + id, {
            responseType: 'json',
            withCredentials: true,
            observe: 'response',
        });
    }

    deleteMyAttempts(id: number) {
        return this.http.delete(
            format(apiEndpoints.myAttempts, id.toString()),
            {
                responseType: 'json',
                withCredentials: true,
                observe: 'response',
            },
        );
    }

    getLastSubmission(params: any) {
        let httpParams = new HttpParams();

        if (params.competition_id)
            httpParams = httpParams.set(
                'competition_id',
                params.competition_id,
            );
        if (params.question_id)
            httpParams = httpParams.set('question_id', params.question_id);

        return this.http.get<{ data: string }>(
            apiEndpoints.submission + params.lang,
            {
                responseType: 'json',
                withCredentials: true,
                observe: 'response',
                params: httpParams,
            },
        );
    }

    getFileStatus(params: {
        competition_id: number;
        question_id: number;
        file_type: string;
    }) {
        const endpoint =
            format(
                apiEndpoints.question,
                params.competition_id.toString()!,
                params.question_id.toString() || '',
            ) +
            '/' +
            params.file_type;

        return this.http.get(endpoint, {
            responseType: 'json',
            withCredentials: true,
            observe: 'response',
        });
    }

    fetchVerification(params: { competition_id: number; question_id: number }) {
        const endpoint =
            format(
                apiEndpoints.question,
                params.competition_id.toString()!,
                params.question_id.toString()!,
            ) + '/verification';

        return this.http.get(endpoint, {
            responseType: 'json',
            withCredentials: true,
            observe: 'response',
        });
    }

    fetchQuality(params: { competition_id: number }) {
        const endpoint = format(
            apiEndpoints.competitionQuality,
            params.competition_id.toString()!,
        );

        return this.http.get(endpoint, {
            responseType: 'json',
            withCredentials: true,
            observe: 'response',
        });
    }

    verifySolution(exe: HunterExecutable) {
        const endpoint =
            format(
                apiEndpoints.question,
                exe.for.competition_id.toString()!,
                exe.for.question_id.toString()!,
            ) + '/verification';

        return this.http.post(
            endpoint,
            { solution: exe.solution },
            {
                responseType: 'json',
                withCredentials: true,
                observe: 'response',
            },
        );
    }

    judgeSolution(exe: HunterExecutable, samples = false) {
        return this.http.post(
            apiEndpoints.submit,
            { exec: exe, samples: samples },
            {
                responseType: 'json',
                withCredentials: true,
                observe: 'response',
            },
        );
    }

    postQuestion(params: { competition_id: number; type: number }) {
        const endpoint = format(
            apiEndpoints.question,
            params.competition_id.toString()!,
            '',
        );
        return this.http.post<QuestionInfo>(
            endpoint,
            { competition_id: params.competition_id, type: params.type },
            {
                withCredentials: true,
                observe: 'response',
            },
        );
    }

    postFile(params: {
        competition_id: number;
        id: number;
        fileType: string;
        file: File;
    }) {
        const endpoint = format(
            apiEndpoints.question,
            params.competition_id.toString()!,
            params.id.toString() || '',
        );

        const data = new FormData();
        data.append('file', params.file);

        return this.http.post(endpoint + '/' + params.fileType, data, {
            responseType: 'json',
            withCredentials: true,
            observe: 'response',
        });
    }

    deleteQuestion(params: { competition_id: number; id: number }) {
        const endpoint = format(
            apiEndpoints.question,
            params.competition_id.toString()!,
            params.id.toString() || '',
        );
        return this.http.delete(endpoint, {
            responseType: 'json',
            withCredentials: true,
            observe: 'response',
        });
    }

    putQuestion(params: QuestionInfo) {
        const endpoint = format(
            apiEndpoints.question,
            params.competition_id.toString()!,
            params.id.toString() || '',
        );

        return this.http.put(endpoint, params, {
            responseType: 'json',
            withCredentials: true,
            observe: 'response',
        });
    }

    getQuestions(params: { competition_id: number; id?: number }) {
        const endpoint = format(
            apiEndpoints.question,
            params.competition_id.toString()!,
            params.id?.toString() || '',
        );

        return this.http.get<CompetitionInfo>(endpoint, {
            responseType: 'json',
            withCredentials: true,
            observe: 'response',
        });
    }

    startCompetitionSession(params: { id: number }) {
        if (!this.authService.isAuthenticated) {
            return;
        }

        return this.http.post(
            format(apiEndpoints.competitionSession, params.id.toString()),
            {
                responseType: 'json',
                withCredentials: true,
                observe: 'response',
            },
        );
    }

    acceptInvite(params: { invite: string }) {
        return this.http.post<CompetitionInvite>(
            format(apiEndpoints.invites, params.invite),
            {},
            {
                responseType: 'json',
                withCredentials: true,
                observe: 'response',
            },
        );
    }

    removeInvite(params: { comp_id: number; invite_id: number }) {
        return this.http.delete<void>(
            format(
                apiEndpoints.competitionInviteDelete,
                params.comp_id,
                params.invite_id,
            ),
            {
                responseType: 'json',
                withCredentials: true,
                observe: 'response',
            },
        );
    }

    getInvite(params: { invite: string }) {
        return this.http.get<CompetitionInvite>(
            format(apiEndpoints.invites, params.invite),
            {
                responseType: 'json',
                withCredentials: true,
                observe: 'response',
            },
        );
    }

    createInvites(params: { id: number; invites: CompetitionInvite[] }) {
        return this.http.post<CompetitionInvite[]>(
            format(apiEndpoints.competitionInvites, params.id),
            params.invites,
            {
                responseType: 'json',
                withCredentials: true,
                observe: 'response',
            },
        );
    }

    postCompetition(params: { title: string; practice: boolean }) {
        if (!this.authService.isAuthenticated) {
            return;
        }

        return this.http.post(apiEndpoints.competition, params, {
            responseType: 'json',
            withCredentials: true,
            observe: 'response',
        });
    }

    putCompetitionInfo(competition: CompetitionInfo) {
        return this.http.put(apiEndpoints.competition, competition, {
            observe: 'response',
            responseType: 'json',
            withCredentials: true,
        });
    }

    parseCompetitionTypes(comp: CompetitionInfo) {
        const dateOrNull = (date: any) => {
            if (date === null) {
                return null;
            }
            return new Date(date as unknown as string);
        };
        comp.created_at = dateOrNull(comp.created_at)!;
        comp.updated_at = dateOrNull(comp.updated_at)!;
        comp.deleted_at = dateOrNull(comp.deleted_at);
        comp.scheduled_at = dateOrNull(comp.scheduled_at);
        comp.scheduled_end_at = dateOrNull(comp.scheduled_end_at);

        comp.questions = comp.questions?.map((ques) => {
            ques.created_at = new Date(ques.created_at as unknown as string);
            ques.updated_at = new Date(ques.updated_at as unknown as string);
            ques.deleted_at = dateOrNull(ques.deleted_at);
            return ques;
        });
    }

    getCompetitions(params: any) {
        let httpParams = new HttpParams();
        if (params?.id) httpParams = httpParams.set('id', params.id);
        if (params?.query) httpParams = httpParams.set('query', params.query);
        if (params?.duration)
            httpParams = httpParams.set('duration', params.duration);
        if (params?.community_id)
            httpParams = httpParams.set('community_id', params.community_id);
        if (params?.liveStatus)
            httpParams = httpParams.set('liveStatus', params.liveStatus);
        if (params?.practice)
            httpParams = httpParams.set('practice', params.practice);
        if (params?.qtype !== '' && params?.qtype !== undefined)
            httpParams = httpParams.set('qtype', params.qtype);
        if (params?.orderBy)
            httpParams = httpParams.set('orderBy', params.orderBy);
        if (params?.selfOnly)
            httpParams = httpParams.set('selfOnly', params.selfOnly);
        if (params?.invited)
            httpParams = httpParams.set('invited', params.invited);
        if (params?.after !== undefined)
            httpParams = httpParams.set('after', params.after);
        if (params?.limit) httpParams = httpParams.set('limit', params.limit);

        return new Promise<{
            data: CompetitionInfo[];
            meta: { total: number };
        }>((resolve, reject) => {
            this.http
                .get<{
                    data: CompetitionInfo[];
                    meta: { total: number };
                }>(apiEndpoints.getCompetitions, {
                    observe: 'response',
                    responseType: 'json',
                    withCredentials: true,
                    params: httpParams,
                })
                .subscribe((res) => {
                    const body = res.body!;
                    body.data?.forEach((comp) => {
                        this.parseCompetitionTypes(comp);
                    });
                    resolve(body);
                });
        });
    }

    getCompetitionInfo(id: string) {
        return this.http.get(apiEndpoints.competition + '/' + id, {
            responseType: 'json',
            observe: 'response',
        });
    }

    getImportSchema() {
        return new Promise<any>((resolve) => {
            if (this.importSchemaCache) {
                resolve(this.importSchemaCache);
                return;
            }
            this.http
                .get(apiEndpoints.questionImportSchema, {
                    responseType: 'json',
                    withCredentials: true,
                    observe: 'response',
                })
                .subscribe({
                    next: (res) => {
                        this.importSchemaCache = res.body;
                        resolve(res.body);
                    },
                    error: () => resolve(null),
                });
        });
    }

    importQuestions(
        comp_id: number,
        params: {
            delete_existing: boolean;
            default_points: number;
            default_neg_points: number;
            questions: any[];
        },
    ) {
        const endpoint = format(
            apiEndpoints.questionImport,
            comp_id.toString(),
        );
        return this.http.post(endpoint, params, {
            responseType: 'json',
            withCredentials: true,
            observe: 'response',
        });
    }

    getMaterials(comp_id: number) {
        const endpoint = format(apiEndpoints.materials, comp_id.toString());
        return this.http.get<MaterialInfo[]>(endpoint, {
            responseType: 'json',
            withCredentials: true,
            observe: 'response',
        });
    }

    getMaterialDetail(comp_id: number, material_id: number) {
        const endpoint = format(
            apiEndpoints.materialDetail,
            comp_id.toString(),
            material_id.toString(),
        );
        return this.http.get<MaterialInfo>(endpoint, {
            responseType: 'json',
            withCredentials: true,
            observe: 'response',
        });
    }

    createMaterial(
        comp_id: number,
        params: { title: string; type: number; content?: string },
        file?: File,
    ) {
        const endpoint = format(apiEndpoints.materials, comp_id.toString());
        const data = new FormData();
        data.append('title', params.title || '');
        data.append('type', String(params.type));
        if (params.type === 0) {
            data.append('content', params.content || '');
        } else if (file) {
            data.append('file', file);
        }
        return this.http.post<MaterialInfo>(endpoint, data, {
            responseType: 'json',
            withCredentials: true,
            observe: 'response',
        });
    }

    updateMaterial(
        comp_id: number,
        material_id: number,
        params: { title?: string; content?: string },
        file?: File,
    ) {
        const endpoint = format(
            apiEndpoints.materialDetail,
            comp_id.toString(),
            material_id.toString(),
        );
        const data = new FormData();
        if (params.title !== undefined) data.append('title', params.title);
        if (params.content !== undefined)
            data.append('content', params.content);
        if (file) data.append('file', file);
        return this.http.put<MaterialInfo>(endpoint, data, {
            responseType: 'json',
            withCredentials: true,
            observe: 'response',
        });
    }

    deleteMaterial(comp_id: number, material_id: number) {
        const endpoint = format(
            apiEndpoints.materialDetail,
            comp_id.toString(),
            material_id.toString(),
        );
        return this.http.delete(endpoint, {
            responseType: 'json',
            withCredentials: true,
            observe: 'response',
        });
    }
}
