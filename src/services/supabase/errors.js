export function unwrapSupabaseResponse(response) {
  if (response.error) {
    throw response.error;
  }

  return response.data;
}

