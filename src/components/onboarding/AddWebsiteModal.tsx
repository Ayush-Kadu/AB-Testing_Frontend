import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { setUser } from '../../slices/userSlice';
import { Modal } from '../ui/modal';
import { useModal } from '../../hooks/useModal';
import apiCall from '../../utils/apiInterceptor';
import Me from '../../services/authServices';
import { toast } from 'react-toastify';
import { Globe, Check, X } from 'lucide-react';

interface AddWebsiteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onWebsiteAdded?: () => void;
}

const AddWebsiteModal: React.FC<AddWebsiteModalProps> = ({ isOpen, onClose, onWebsiteAdded }) => {
  const user = useSelector((state: RootState) => state.user.user);
  const dispatch = useDispatch();
  const [newWebsite, setNewWebsite] = useState("");
  const [isPrimary, setIsPrimary] = useState(false);
  const [isActive, setIsActive] = useState(true); // Default to active
  const [newWebsiteError, setNewWebsiteError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchUserData = async () => {
    try {
      const updatedUser: any = await Me();
      if (updatedUser?.user) {
        dispatch(setUser(updatedUser?.user));
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  const handleAddWebsite = async () => {
    if (!newWebsite.trim()) {
      setNewWebsiteError("Website URL is required");
      return;
    }

    // Basic URL validation
    const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
    if (!urlPattern.test(newWebsite.trim())) {
      setNewWebsiteError("Please enter a valid website URL");
      return;
    }

    try {
      setIsSubmitting(true);
      await apiCall.post(`/auth/add/websites`, {
        website: newWebsite.trim(),
        isPrimary,
        isActive
      });
      
      await fetchUserData();
      setNewWebsite("");
      setIsPrimary(false);
      setIsActive(true);
      setNewWebsiteError("");
      
      toast.success('Website added successfully!');
      onWebsiteAdded?.();
      onClose(); // Close the modal after successful addition
    } catch (error: any) {
      console.error("Error adding website:", error);
      console.log("Error response:", error?.response);
      console.log("Error message:", error?.response?.data?.message);
      setNewWebsiteError(error?.response?.data?.message || "Failed to add website");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setNewWebsite("");
    setIsPrimary(false);
    setIsActive(true);
    setNewWebsiteError("");
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} className="max-w-[500px] m-4">
      <div className="relative w-full p-6 bg-white rounded-3xl dark:bg-gray-900">
        <div className="px-2">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
              <Globe className="w-6 h-6 text-white" />
            </div>
            <div>
              <h4 className="text-xl font-semibold text-gray-800 dark:text-white/90">
                Add Website
              </h4>
                             <p className="text-sm text-gray-500 dark:text-gray-400">
                 Add your website to start tracking
               </p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Website URL Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Website URL <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={newWebsite}
                onChange={(e) => {
                  setNewWebsite(e.target.value);
                  if (newWebsiteError) setNewWebsiteError("");
                }}
                placeholder="https://example.com"
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                  newWebsiteError 
                    ? 'border-red-300 focus:border-red-500' 
                    : 'border-gray-300 focus:border-blue-500'
                } dark:bg-gray-800 dark:border-gray-600 dark:text-white`}
              />
              {newWebsiteError && (
                <p className="text-red-500 text-sm mt-1">{newWebsiteError}</p>
              )}
            </div>

            {/* Checkboxes */}
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPrimary}
                  onChange={(e) => setIsPrimary(e.target.checked)}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Make Primary
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  (This will be your main tracking website)
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Active
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  (Enable tracking for this website)
                </span>
              </label>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
                             <button
                 onClick={handleClose}
                 className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
               >
                 Cancel
               </button>
              <button
                onClick={handleAddWebsite}
                disabled={isSubmitting || !newWebsite.trim()}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Adding...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Add Website
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default AddWebsiteModal;
