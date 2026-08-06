import { NextResponse } from "next/server";

export interface ApiSuccessResponse<T = unknown> {
  success: true;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: Record<string, string[]> | string[];
}

export function successResponse<T>(
  data: T,
  message: string = "Success",
  status: number = 200
): NextResponse<ApiSuccessResponse<T>> {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
    },
    { status }
  );
}

export function errorResponse(
  message: string = "Something went wrong",
  status: number = 500,
  errors?: Record<string, string[]> | string[]
): NextResponse<ApiErrorResponse> {
  return NextResponse.json(
    {
      success: false,
      message,
      ...(errors && { errors }),
    },
    { status }
  );
}

export function validationError(
  errors: Record<string, string[]>
): NextResponse<ApiErrorResponse> {
  return errorResponse("Validation failed", 400, errors);
}

export function unauthorizedError(
  message: string = "Unauthorized"
): NextResponse<ApiErrorResponse> {
  return errorResponse(message, 401);
}

export function forbiddenError(
  message: string = "Forbidden"
): NextResponse<ApiErrorResponse> {
  return errorResponse(message, 403);
}

export function notFoundError(
  message: string = "Not found"
): NextResponse<ApiErrorResponse> {
  return errorResponse(message, 404);
}
