export const msalConfig = {
  auth: {
    clientId: '9000a089-be9a-4947-b551-7fe2f4e162d8',
    authority: 'https://login.microsoftonline.com/5d7722b0-88cf-4bdf-a54c-b4f65e901cfb',
    redirectUri: window.location.origin,
  },
  cache: {
    cacheLocation: 'localStorage',
    storeAuthStateInCookie: false,
  },
  system: {
    loggerOptions: {
      loggerCallback: (level: any, message: string, containsPii: any) => {
        if (containsPii) {
          return;
        }
        switch (level) {
          case 0:
            console.error(message);
            return;
          case 1:
            console.warn(message);
            return;
          case 2:
            console.info(message);
            return;
          case 3:
            console.debug(message);
            return;
        }
      },
    },
  },
};
