import apiCall from '../utils/apiInterceptor'

export default async function Me() {
    try {
        const res = await apiCall.get('auth/me');
        return res
    } catch (error: any) {
        throw error
    }
}