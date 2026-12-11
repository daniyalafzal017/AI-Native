import { getActiveUser } from "@/lib/auth";
import { getAuthorizedDocument } from "@/lib/document-service";
import { HttpError, handleApiError, jsonOk } from "@/lib/api-response";
import { getSourceFilePresignedUrl } from "@/lib/storage";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const activeUser = await getActiveUser(request);
    const document = await getAuthorizedDocument(id, activeUser.id);

    if (!document.sourceFileKey) {
      throw new HttpError(404, "This document does not have an original source file");
    }

    const url = await getSourceFilePresignedUrl(
      document.sourceFileKey,
      document.sourceFileName,
    );

    return jsonOk({
      url,
      fileName: document.sourceFileName,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
