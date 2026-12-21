const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

/**
 * Submits a contact / booking enquiry to the Java Spring Boot REST API.
 * Endpoint: POST /api/enquiries
 */
export async function submitEnquiry(payload) {
  const endpoint = `${API_BASE_URL}/api/enquiries`;

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    const networkError = new Error(
      'Unable to reach the Java Spring Boot enquiry server (http://localhost:8080). Please ensure the backend service is running.'
    );
    networkError.code = 'BACKEND_UNREACHABLE';
    throw networkError;
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    if (response.status >= 500 && !data) {
      const proxyError = new Error(
        'The enquiry server did not respond. Please verify the Java Spring Boot backend is running on port 8080.'
      );
      proxyError.code = 'BACKEND_UNREACHABLE';
      throw proxyError;
    }

    const apiError = new Error(
      data?.message || 'Please review the highlighted fields and try submitting again.'
    );
    apiError.status = response.status;
    apiError.fieldErrors = data?.fieldErrors || {};
    throw apiError;
  }

  return data;
}
