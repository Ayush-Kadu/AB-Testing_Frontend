import { PublicClientApplication } from '@azure/msal-browser';
import { msalConfig } from '../config/microsoftConfig';

export class MicrosoftAuthService {
  private msalInstance: PublicClientApplication;

  constructor() {
    this.msalInstance = new PublicClientApplication(msalConfig);
  }

  async login() {
    try {
      const loginRequest = {
        scopes: ['openid', 'profile', 'email'],
      };
      
      const response = await this.msalInstance.loginPopup(loginRequest);
      return response;
    } catch (error) {
      console.error('Microsoft login failed:', error);
      throw error;
    }
  }

  async logout() {
    try {
      await this.msalInstance.logoutPopup();
    } catch (error) {
      console.error('Microsoft logout failed:', error);
      throw error;
    }
  }

  getCurrentAccount() {
    const accounts = this.msalInstance.getAllAccounts();
    return accounts.length > 0 ? accounts[0] : null;
  }

  async getAccessToken() {
    const account = this.getCurrentAccount();
    if (!account) {
      throw new Error('No active account found');
    }

    try {
      const request = {
        scopes: ['openid', 'profile', 'email'],
        account: account,
      };

      const response = await this.msalInstance.acquireTokenSilent(request);
      return response.accessToken;
    } catch (error) {
      console.error('Failed to acquire access token:', error);
      throw error;
    }
  }
}

export const microsoftAuthService = new MicrosoftAuthService();
