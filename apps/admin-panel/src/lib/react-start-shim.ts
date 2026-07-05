// Mocks the TanStack Start hook/middleware/server function primitives on the client
export function useServerFn(fn: any) {
  return fn;
}

export function createServerFn(config?: any) {
  const builder = {
    middleware(mw: any) {
      return builder;
    },
    inputValidator(validator: any) {
      return builder;
    },
    handler(fn: any) {
      return fn;
    }
  };
  return builder;
}

export function createMiddleware() {
  const builder = {
    server(fn: any) {
      return builder;
    },
    client(fn: any) {
      return builder;
    }
  };
  return builder;
}

export function createStart() {
  return {};
}
