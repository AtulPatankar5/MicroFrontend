import axios from 'axios';

export type Environment = 'pd-dev' | 'pd-qa' | 'pd-qa-postgres' | 'custom';
export type ProducerRequestType = 'post' | 'post-xml' | 'get';

export const ENVIRONMENTS: { id: Environment; label: string; baseUrl: string }[] = [
  {
    id: 'pd-dev',
    label: 'pd-dev',
    baseUrl: 'https://protean-kube-pd-dev.fortytwo42.in/producer/internal/v1',
  },
  {
    id: 'pd-qa',
    label: 'pd-qa',
    baseUrl: 'https://protean-kube-pd-qa.fortytwo42.in/producer/internal/v1',
  },
  {
    id: 'pd-qa-postgres',
    label: 'pd-qa-postgres',
    baseUrl: 'https://pd-qa-postgres.fortytwo42.in/producer/internal/v1',
  },
];

export function getEndpointsForEnv(env: Environment, customBaseUrl = '') {
  const envObj = ENVIRONMENTS.find((e) => e.id === env) || ENVIRONMENTS[0];
  const baseUrl = (env === 'custom' ? customBaseUrl.trim() : envObj.baseUrl).replace(/\/+$/, '');
  return {
    POST_JSON: `${baseUrl}/post`,
    POST_XML: `${baseUrl}/post-xml`,
    GET: `${baseUrl}/get?message=hello&source=postman`,
  };
}

export async function callProducerApi(
  type: ProducerRequestType = 'post',
  env: Environment = 'pd-dev',
  customBaseUrl = '',
  combinedHeaders: Record<string, string> = {},
  setActiveEndpoint?: (endpoint: string) => void,
) {
  const endpoints = getEndpointsForEnv(env, customBaseUrl);
  let activeEndpoint = '';
  let status: number;
  let ok: boolean;
  let data: unknown;

  try {
    if (type === 'post') {
      activeEndpoint = `POST ${endpoints.POST_JSON}`;
      setActiveEndpoint?.(activeEndpoint);
      const axiosRes = await axios.post(
        endpoints.POST_JSON,
        { account: '123', amount: 42 },
        {
          headers: {
            'Content-Type': 'application/json',
            ...combinedHeaders,
          },
          validateStatus: () => true,
        },
      );
      status = axiosRes.status;
      ok = status >= 200 && status < 300;
      data = axiosRes.data;
    } else {
      let res: Response;
      if (type === 'post-xml') {
        activeEndpoint = `POST ${endpoints.POST_XML}`;
        setActiveEndpoint?.(activeEndpoint);
        res = await fetch(endpoints.POST_XML, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/xml',
            ...combinedHeaders,
          },
          body: '<payment><account>123</account><amount>42</amount></payment>',
        });
      } else {
        activeEndpoint = `GET ${endpoints.GET}`;
        setActiveEndpoint?.(activeEndpoint);
        res = await fetch(endpoints.GET, {
          method: 'GET',
          headers: {
            ...combinedHeaders,
          },
        });
      }
      status = res.status;
      ok = res.ok;
      const text = await res.text();
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }

    const result = { endpoint: activeEndpoint, status, ok, data };
    console.log(`[${activeEndpoint}] Response:`, result);
    return result;
  } catch (error) {
    console.error(`[${activeEndpoint || endpoints.POST_JSON}] Request failed:`, error);
    throw error;
  }
}

