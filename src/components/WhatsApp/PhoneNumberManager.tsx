import React, { useState, useEffect } from 'react';
import { Phone, CheckCircle, Clock, Send, Trash2, RefreshCw } from 'lucide-react';
import { toast } from 'react-toastify';
import apiCall from '../../utils/apiInterceptor';

interface PhoneNumberManagerProps {
    onSuccess?: () => void;
}

interface PhoneNumberInfo {
    id: string;
    display_phone_number: string;
    verified_name: string;
    code_verification_status: string;
    quality_rating: string;
    status: string;
}

const PhoneNumberManager: React.FC<PhoneNumberManagerProps> = ({ onSuccess }) => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [verifiedName, setVerifiedName] = useState('');
    const [countryCode, setCountryCode] = useState('+1');
    const [loading, setLoading] = useState(false);
    const [phoneNumberId, setPhoneNumberId] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [step, setStep] = useState<'add' | 'verify'>('add');
    const [verificationMethod, setVerificationMethod] = useState<'SMS' | 'VOICE'>('SMS');
    const [existingPhoneNumbers, setExistingPhoneNumbers] = useState<PhoneNumberInfo[]>([]);
    const [loadingList, setLoadingList] = useState(true);
    const [deleting, setDeleting] = useState<string | null>(null);

    const countryCodes = [
        { code: '+1', country: 'United States/Canada' },
        { code: '+44', country: 'United Kingdom' },
        { code: '+91', country: 'India' },
        { code: '+86', country: 'China' },
        { code: '+81', country: 'Japan' },
        { code: '+49', country: 'Germany' },
        { code: '+33', country: 'France' },
        { code: '+39', country: 'Italy' },
        { code: '+34', country: 'Spain' },
        { code: '+55', country: 'Brazil' },
        { code: '+52', country: 'Mexico' },
        { code: '+61', country: 'Australia' },
        { code: '+971', country: 'UAE' },
        { code: '+966', country: 'Saudi Arabia' }
    ];

    // Fetch existing phone numbers
    const fetchPhoneNumbers = async () => {
        setLoadingList(true);
        try {
            const response: any = await apiCall.get('/auth/whatsapp/phone-numbers/list');
            if (response.success) {
                setExistingPhoneNumbers(response.phoneNumbers || []);
            }
        } catch (error: any) {
            console.error('Error fetching phone numbers:', error);
        } finally {
            setLoadingList(false);
        }
    };

    useEffect(() => {
        fetchPhoneNumbers();
    }, []);

    // Delete phone number
    const handleDeletePhoneNumber = async (phoneNumberId: string, displayNumber: string) => {
        if (!confirm(`Are you sure you want to delete the phone number ${displayNumber}?`)) {
            return;
        }

        setDeleting(phoneNumberId);
        try {
            const response: any = await apiCall.delete(`/auth/whatsapp/phone-numbers/${phoneNumberId}`);
            if (response.success) {
                toast.success('Phone number deleted successfully');
                fetchPhoneNumbers();
                if (onSuccess) onSuccess();
            }
        } catch (error: any) {
            const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Failed to delete phone number';
            toast.error(`Failed to delete: ${errorMsg}`);
        } finally {
            setDeleting(null);
        }
    };

    const handleAddPhoneNumber = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!phoneNumber.trim()) {
            toast.error('Phone number is required');
            return;
        }

        setLoading(true);
        try {
            const fullPhoneNumber = countryCode.replace('+', '') + phoneNumber.replace(/\D/g, '');
            
            const response: any = await apiCall.post('/auth/whatsapp/phone-numbers/add', {
                phoneNumber: fullPhoneNumber,
                verifiedName: verifiedName || 'Business'
            });

            if (response.success) {
                toast.success('Phone number added successfully! Now requesting verification code...');
                setPhoneNumberId(response.data.id);
                
                // Automatically request verification code
                await requestVerificationCode(response.data.id);
            }
        } catch (error: any) {
            console.error('❌ Error adding phone number:', error.response?.data);
            const errorMsg = error.response?.data?.details?.message || error.response?.data?.error || error.response?.data?.message || 'Failed to add phone number';
            toast.error(`Failed to add phone number: ${errorMsg}`);
        } finally {
            setLoading(false);
        }
    };

    const requestVerificationCode = async (phoneId?: string) => {
        const targetPhoneId = phoneId || phoneNumberId;
        
        if (!targetPhoneId) {
            toast.error('Phone number ID is required');
            return;
        }

        setLoading(true);
        try {
            const response: any = await apiCall.post('/auth/whatsapp/phone-numbers/request-code', {
                phoneNumberId: targetPhoneId,
                method: verificationMethod
            });

            if (response.success) {
                toast.success(`Verification code sent via ${verificationMethod}!`);
                setStep('verify');
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to request verification code');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyPhoneNumber = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!verificationCode.trim()) {
            toast.error('Verification code is required');
            return;
        }

        setLoading(true);
        try {
            const response: any = await apiCall.post('/auth/whatsapp/phone-numbers/verify', {
                phoneNumberId,
                code: verificationCode
            });

            if (response.success) {
                toast.success('Phone number verified successfully! 🎉');
                // Reset form
                setPhoneNumber('');
                setVerifiedName('');
                setVerificationCode('');
                setPhoneNumberId('');
                setStep('add');
                if (onSuccess) onSuccess();
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to verify phone number');
        } finally {
            setLoading(false);
        }
    };

    const handleResendCode = () => {
        requestVerificationCode();
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'CONNECTED':
                return (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Connected
                    </span>
                );
            case 'PENDING':
                return (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400">
                        <Clock className="w-3 h-3 mr-1" />
                        Pending
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400">
                        {status}
                    </span>
                );
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <Phone className="w-6 h-6 text-blue-600" />
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                        Phone Number Management
                    </h3>
                </div>
                <button
                    onClick={fetchPhoneNumbers}
                    disabled={loadingList}
                    className="flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    <RefreshCw className={`w-4 h-4 ${loadingList ? 'animate-spin' : ''}`} />
                    Refresh
                </button>
            </div>

            {/* Existing Phone Numbers */}
            {existingPhoneNumbers.length > 0 && (
                <div className="mb-6">
                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        Your Phone Numbers ({existingPhoneNumbers.length})
                    </h4>
                    <div className="space-y-2">
                        {existingPhoneNumbers.map((phone) => (
                            <div
                                key={phone.id}
                                className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:shadow-md transition-shadow"
                            >
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-1">
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {phone.display_phone_number}
                                        </span>
                                        {getStatusBadge(phone.status)}
                                    </div>
                                    <div className="flex items-center gap-4 text-xs text-gray-600 dark:text-gray-400">
                                        <span>{phone.verified_name}</span>
                                        {phone.quality_rating && (
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                                                Quality: {phone.quality_rating}
                                            </span>
                                        )}
                                        {phone.code_verification_status && (
                                            <span>Verification: {phone.code_verification_status}</span>
                                        )}
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDeletePhoneNumber(phone.id, phone.display_phone_number)}
                                    disabled={deleting === phone.id}
                                    className="ml-4 p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg disabled:opacity-50"
                                    title="Delete phone number"
                                >
                                    {deleting === phone.id ? (
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-red-600"></div>
                                    ) : (
                                        <Trash2 className="w-5 h-5" />
                                    )}
                                </button>
                            </div>
                        ))}
                    </div>
                    <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                        <p className="text-sm text-yellow-800 dark:text-yellow-300">
                            <strong>Note:</strong> If you've reached your phone number limit, delete an unused number before adding a new one.
                        </p>
                    </div>
                </div>
            )}

            <hr className="my-6 border-gray-200 dark:border-gray-700" />

            <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                Add New Phone Number
            </h4>

            {step === 'add' ? (
                <form onSubmit={handleAddPhoneNumber} className="space-y-4">
                    {/* Phone Number */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Phone Number *
                        </label>
                        <div className="flex gap-2">
                            <select
                                value={countryCode}
                                onChange={(e) => setCountryCode(e.target.value)}
                                className="w-32 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            >
                                {countryCodes.map(({ code, country }) => (
                                    <option key={code} value={code}>
                                        {code} {country}
                                    </option>
                                ))}
                            </select>
                            <input
                                type="tel"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                placeholder="1234567890"
                                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                required
                            />
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Enter phone number without country code or special characters
                        </p>
                    </div>

                    {/* Verified Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Business Display Name
                        </label>
                        <input
                            type="text"
                            value={verifiedName}
                            onChange={(e) => setVerifiedName(e.target.value)}
                            placeholder="e.g., My Business"
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        />
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            This name will be displayed to customers
                        </p>
                    </div>

                    {/* Verification Method */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Verification Method
                        </label>
                        <div className="flex gap-4">
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    value="SMS"
                                    checked={verificationMethod === 'SMS'}
                                    onChange={(e) => setVerificationMethod(e.target.value as 'SMS')}
                                    className="mr-2"
                                />
                                <span className="text-sm text-gray-700 dark:text-gray-300">SMS</span>
                            </label>
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    value="VOICE"
                                    checked={verificationMethod === 'VOICE'}
                                    onChange={(e) => setVerificationMethod(e.target.value as 'VOICE')}
                                    className="mr-2"
                                />
                                <span className="text-sm text-gray-700 dark:text-gray-300">Voice Call</span>
                            </label>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <>
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                Adding Phone Number...
                            </>
                        ) : (
                            <>
                                <Send className="w-5 h-5" />
                                Add & Request Verification Code
                            </>
                        )}
                    </button>

                    {/* Info */}
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                        <p className="text-sm text-yellow-800 dark:text-yellow-300">
                            <strong>Note:</strong> After adding the phone number, you'll receive a verification code 
                            via {verificationMethod}. You'll need to enter this code to complete the setup.
                        </p>
                    </div>
                </form>
            ) : (
                <form onSubmit={handleVerifyPhoneNumber} className="space-y-4">
                    {/* Success Message */}
                    <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5" />
                            <div>
                                <p className="text-sm font-medium text-green-800 dark:text-green-300">
                                    Verification code sent!
                                </p>
                                <p className="text-sm text-green-700 dark:text-green-400 mt-1">
                                    Check your phone for the verification code sent to {countryCode} {phoneNumber}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Verification Code */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Verification Code *
                        </label>
                        <input
                            type="text"
                            value={verificationCode}
                            onChange={(e) => setVerificationCode(e.target.value)}
                            placeholder="Enter 6-digit code"
                            maxLength={6}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-center text-2xl tracking-widest"
                            required
                        />
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3">
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                    Verifying...
                                </>
                            ) : (
                                <>
                                    <CheckCircle className="w-5 h-5" />
                                    Verify Phone Number
                                </>
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={handleResendCode}
                            disabled={loading}
                            className="px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:text-white disabled:opacity-50"
                        >
                            Resend Code
                        </button>
                    </div>

                    {/* Back Button */}
                    <button
                        type="button"
                        onClick={() => {
                            setStep('add');
                            setVerificationCode('');
                        }}
                        className="w-full text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                    >
                        ← Back to Add Phone Number
                    </button>
                </form>
            )}

            {/* Info Box */}
            {step === 'add' && (
                <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <p className="text-sm text-blue-800 dark:text-blue-300">
                        <strong>Requirements:</strong>
                    </p>
                    <ul className="text-sm text-blue-700 dark:text-blue-400 mt-2 space-y-1 ml-4">
                        <li>• Phone number must not be registered with WhatsApp personal account</li>
                        <li>• You must have access to receive SMS or voice calls on this number</li>
                        <li>• Verification code is valid for 10 minutes</li>
                        <li>• Once verified, the number can be used for WhatsApp Business messaging</li>
                    </ul>
                </div>
            )}
        </div>
    );
};

export default PhoneNumberManager;
