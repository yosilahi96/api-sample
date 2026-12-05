import {
  After,
  Given,
  Then,
  When,
  World,
  setWorldConstructor
} from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { APIRequestContext, APIResponse, request } from 'playwright';

class PostsWorld extends World {
  apiContext?: APIRequestContext;
  response?: APIResponse;
  responseBody?: unknown;
}

setWorldConstructor(PostsWorld);

After(async function (this: PostsWorld) {
  if (this.apiContext) {
    await this.apiContext.dispose();
  }
});

Given('the API base url is configured', async function (this: PostsWorld) {
  const baseURL =
    process.env.API_BASE_URL ?? 'https://dummy-json.mock.beeceptor.com';
  this.apiContext = await request.newContext({ baseURL });
});

When(
  'I send a {string} request to {string}',
  async function (this: PostsWorld, method: string, path: string) {
    if (!this.apiContext) {
      throw new Error('API request context has not been configured.');
    }

    this.response = await this.apiContext.fetch(path, { method });
    this.responseBody = await this.response.json();
  }
);

Then(
  'the response status should be {int}',
  function (this: PostsWorld, expectedStatus: number) {
    if (!this.response) {
      throw new Error('No API response is available to assert.');
    }

    assert.equal(this.response.status(), expectedStatus);
  }
);

Then(
  'the response body should contain {string} with value {string}',
  function (this: PostsWorld, path: string, expectedValue: string) {
    const actualValue = getJsonPath(this.responseBody, path);
    assert.notEqual(actualValue, undefined, `Response body is missing "${path}".`);
    assert.deepEqual(actualValue, parseExpectedValue(expectedValue));
  }
);

function getJsonPath(value: unknown, path: string): unknown {
  const segments = path.replace(/\[(\d+)\]/g, '.$1').split('.');

  return segments.reduce<unknown>((current, segment) => {
    if (Array.isArray(current)) {
      return current[Number(segment)];
    }

    if (typeof current === 'object' && current !== null) {
      return (current as Record<string, unknown>)[segment];
    }

    return undefined;
  }, value);
}

function parseExpectedValue(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}
