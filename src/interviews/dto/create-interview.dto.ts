export class CreateInterviewDto {
    readonly applicantName: string;
    readonly jobTitle: string;
    readonly type: string;
    readonly date: Date;
    readonly notes?: string;
    readonly status?: string;
}
