export class CreateApplicationDto {
    readonly jobId: string;
    readonly candidateName: string;
    readonly candidateEmail: string;
    readonly resumeUrl?: string;
    readonly status?: string;
}
