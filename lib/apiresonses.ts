export class ApiSuccessResponse {
	status: boolean;
	message: string;
	data?: Record<string, any> | null | undefined;
	constructor(
		status: boolean,
		message: string,
		data?: Record<string, any> | null | undefined
	) {
		this.status = status;
		this.message = message;
		this.data = data;
	}
	toJSON() {
		const resp: Record<string, any> = {
			status: this.status,
			message: this.message,
		};
		// only include data when it's not null/undefined
		if (this.data !== null && this.data !== undefined) {
			resp.data = this.data;
		}
		return resp;
	}
}

export class ApiErrorResponse extends Error {
	status: boolean;
	error: Record<string, any> | null | undefined;

	constructor(
		message: string,
		status: boolean,
		error?: Record<string, any> | null
	) {
		super(message);
		this.name = "ApiErrorResponse";
		this.status = status;
		this.error = error;
	}

	toJSON() {
		const resp: Record<string, any> = {
			status: this.status,
			message: this.message,
		};
		if (this.error !== null) {
			resp.error = this.error;
		}
		return resp;
	}
}
