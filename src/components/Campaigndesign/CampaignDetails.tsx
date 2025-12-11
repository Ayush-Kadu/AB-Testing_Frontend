import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import apiCall from '../../utils/apiInterceptor';
import { useNavigate, useParams } from 'react-router';
import { ToastContainer, toast } from 'react-toastify';
import Me from "../../services/authServices";
import BackButton from '../common/BackButton';


const CampaignDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Helper for time-limited localStorage
  const LOCALSTORAGE_EXPIRY_MS = 4 * 60 * 1000; // 4 minutes
  const FORM_STORAGE_KEY = 'campaignDetailsFormData';
  const CATEGORY_STORAGE_KEY = 'selectedCategory';
  const SUBCATEGORY_STORAGE_KEY = 'selectedSubCategory';

  function saveFormWithExpiry(data: any) {
    const payload = {
      data,
      timestamp: Date.now(),
    };
    localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(payload));
    //   console.log('[saveFormWithExpiry] Saved to localStorage:', payload);
  }

  function loadFormWithExpiry() {
    const raw = localStorage.getItem(FORM_STORAGE_KEY);
    //   console.log('[loadFormWithExpiry] Raw from localStorage:', raw);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      if (parsed.timestamp && Date.now() - parsed.timestamp < LOCALSTORAGE_EXPIRY_MS) {
        //   console.log('[loadFormWithExpiry] Data is valid, restoring:', parsed.data);
        return parsed.data;
      } else {
        localStorage.removeItem(FORM_STORAGE_KEY);
        //   console.log('[loadFormWithExpiry] Data expired, removed from localStorage');
        return null;
      }
    } catch (e) {
      localStorage.removeItem(FORM_STORAGE_KEY);
      // console.error('[loadFormWithExpiry] Error parsing, removed from localStorage', e);
      return null;
    }
  }

  let defaultFormData = {
    campaignName: '',
    category: '',
    subCategory: '',
    noOfTimeToShow: 1,
    websiteId: '',
    showTeaser: true
  };
  const loaded = loadFormWithExpiry();
  if (loaded) {
    defaultFormData = { ...defaultFormData, ...loaded };
  }

  const { register, handleSubmit, setValue, formState: { errors }, getValues, reset } = useForm({
    mode: 'onChange',
    defaultValues: defaultFormData
  });
  const [campaignType, setCampaignType] = useState([])
  const [campaignActions, setCampaignActions] = useState<any>([])
  const [filteredActions, setFilteredActions] = useState<any>([]);
  const [selectedCategory, setSelectedCategory] = useState<any>("");
  const [selectedSubCategory, setSelectedSubCategory] = useState<any>("");

  // New state for websites
  const [websites, setWebsites] = useState<any[]>([]);
  const [selectedWebsite, setSelectedWebsite] = useState<string>("");
  
  // State to track WhatsApp configuration status
  const [isWhatsAppConfigured, setIsWhatsAppConfigured] = useState<boolean | null>(null);
  const [checkingWhatsApp, setCheckingWhatsApp] = useState<boolean>(false);

  // Check if WhatsApp is configured (either direct or multi-tenant)
  const checkWhatsAppConfiguration = async (): Promise<boolean> => {
    try {
      // Check direct WhatsApp configuration
      const directWhatsAppResponse: any = await apiCall.get('/auth/whatsapp/config');
      console.log('📱 Direct WhatsApp config response:', directWhatsAppResponse);
      
      // Check multiple possible response structures
      if (
        (directWhatsAppResponse.success && directWhatsAppResponse.config?.isConfigured) ||
        (directWhatsAppResponse.data?.isConfigured) ||
        (directWhatsAppResponse.isConfigured)
      ) {
        console.log('✅ Direct WhatsApp is configured');
        return true;
      }

      // Check multi-tenant WhatsApp configuration
      try {
        const multiTenantResponse: any = await apiCall.get('/auth/whatsapp/multi-tenant/status');
        console.log('📱 Multi-tenant WhatsApp config response:', multiTenantResponse);
        
        // Check multiple possible response structures
        if (
          multiTenantResponse?.data?.isConfigured ||
          multiTenantResponse?.isConfigured ||
          (multiTenantResponse?.success && multiTenantResponse?.data?.whatsapp)
        ) {
          console.log('✅ Multi-tenant WhatsApp is configured');
          return true;
        }
      } catch (multiTenantError: any) {
        // If multi-tenant endpoint doesn't exist or returns 404, that's okay
        // Only log if it's not a 404
        if (multiTenantError.response?.status !== 404) {
          console.log('⚠️ Multi-tenant WhatsApp check failed:', multiTenantError);
        }
      }

      console.log('❌ WhatsApp is not configured');
      return false;
    } catch (error: any) {
      console.error('Error checking WhatsApp configuration:', error);
      return false;
    }
  };

  const getUserDataAndCampaigns = async () => {
    try {
      const [campaignTypeRes, campaignActionRes, userRes]: any = await Promise.all([
        apiCall.get('/campaign/get-campaign-type'),
        apiCall.get('/campaign/get-campaign-action'),
        Me()
      ]);
      const website = userRes?.user?.websites || '';
      setWebsites(website);
      console.log('campaignActionRes:', campaignActionRes);
      //  console.log('campaignActionRes:', campaignActionRes);
      // console.log('User website:', website);
      // if (website === '' || website === undefined) {
      //   toast.error('Please add your website in profile settings to create campaigns.');
      //   navigate('/profile');
      //   return;
      // }
      if (campaignTypeRes.success && campaignActionRes.success) {
        const user = userRes?.user;
        const role = user?.role;
        const packageDetails = user?.subscription?.packageDetails;

        if (role === "admin") {
          setCampaignType(campaignTypeRes.data);
          setCampaignActions(campaignActionRes.data);
        } else {
          let category = packageDetails?.category || [];
          let subCategory = packageDetails?.subCategory || [];
          let triggerList = packageDetails?.triggerType || [];

          if (category.length === 0 || subCategory.length === 0 || triggerList.length === 0) {
            try {
              const response: any = await apiCall.get("/pricing/get-packages");

              const freePackage = response?.monthly?.find((pkg: any) => pkg.isDefault === true);

              if (freePackage) {
                category = category.length ? category : freePackage.category || [];
                subCategory = subCategory.length ? subCategory : freePackage.subCategory || [];
                triggerList = triggerList.length ? triggerList : freePackage.triggerType || [];
              }

            } catch (error) {
              console.error("Error fetching Free package:", error);
            }
          }

          const campaignTypeFiltered = campaignTypeRes.data.filter((el: any) =>
            category.includes(el.label)
          );
          setCampaignType(campaignTypeFiltered);


          const campaignActionsFiltered = campaignActionRes.data.filter((el: any) =>
            subCategory.includes(el.label)
          );
          setCampaignActions(campaignActionsFiltered);
        }
      }
    } catch (error) {
      toast.error('Error fetching package details.');
    }
  };



  useEffect(() => {
    if (id) {
      fetchTemplate(id);
    }
  }, [id]);

  useEffect(() => {
    getUserDataAndCampaigns();
  }, []);

  // Check WhatsApp configuration on mount
  useEffect(() => {
    const checkConfig = async () => {
      setCheckingWhatsApp(true);
      const isConfigured = await checkWhatsAppConfiguration();
      setIsWhatsAppConfigured(isConfigured);
      setCheckingWhatsApp(false);
    };
    checkConfig();
  }, []);

  // Re-check WhatsApp configuration when WhatsApp subcategory is selected
  useEffect(() => {
    if (selectedSubCategory === 'WhatsApp') {
      const checkConfig = async () => {
        setCheckingWhatsApp(true);
        const isConfigured = await checkWhatsAppConfiguration();
        setIsWhatsAppConfigured(isConfigured);
        setCheckingWhatsApp(false);
      };
      checkConfig();
    }
  }, [selectedSubCategory]);

  useEffect(() => {
    if (selectedCategory) {
      console.log('Selected category changed:', selectedCategory);
      const filtered = campaignActions.filter((action: any) => action.campaignTypeName === selectedCategory);
      console.log('Filtered actions:', filtered);
      setFilteredActions(filtered);
    } else {
      setFilteredActions([]);
    }
  }, [selectedCategory, campaignActions]);

  // Handle the case where campaign data is loaded but options haven't loaded yet
  useEffect(() => {
    if (id && selectedCategory && campaignActions.length > 0) {
      const filtered = campaignActions.filter((action: any) => action.campaignTypeName === selectedCategory);
      setFilteredActions(filtered);
    }
  }, [id, selectedCategory, campaignActions]);


  const fetchTemplate = async (templateId: string) => {
    try {
      if (!templateId) {
        alert('Please provide a template id');
        return;
      }

      const template: any = await apiCall.get('/campaign/get-campaign/' + templateId);
      if (template.success) {
        //  console.log(template.data);
        const temp = template?.data;
        setValue('campaignName', temp?.campaignName);
        setValue('subCategory', temp?.subCategory);
        setValue('category', temp?.category);
        setValue('noOfTimeToShow', temp?.noOfTimeToShow || 1)
        setSelectedCategory(temp?.category);
        setSelectedSubCategory(temp?.subCategory);
        console.log('temp?.websiteId:', temp?.subCategory);
        // Clear localStorage when editing an existing campaign to prevent conflicts
        localStorage.removeItem(CATEGORY_STORAGE_KEY);
        localStorage.removeItem(SUBCATEGORY_STORAGE_KEY);
        localStorage.removeItem(FORM_STORAGE_KEY);
      }

    } catch (error) {
      console.log('error: ', error);
    }
  }

  // const onSubmit = async (data: any) => {
  //   if (id) {
  //     const endpoint = `/campaign/update-campaign/${id}`
  //     const res: any = await apiCall.put(endpoint, data)
  //     if (res.success) {
  //       navigate(`/campaign/triggers/${res.data?._id}`)
  //     }
  //   } else {
  //     const endpoint = `/campaign/create-campaign`
  //     const res: any = await apiCall.post(endpoint, data)
  //     if (res.success) {
  //       navigate(`/campaign/triggers/${res.data?._id}`)
  //     }
  //   }
  // };


  const onSubmit = async (data: any) => {
    // Check WhatsApp configuration if user is trying to create/update a WhatsApp campaign
    if (data.subCategory === 'WhatsApp') {
      const isWhatsAppConfigured = await checkWhatsAppConfiguration();
      if (!isWhatsAppConfigured) {
        toast.error('Please configure WhatsApp in Account Settings before creating a WhatsApp campaign.', {
          position: 'top-center',
          autoClose: 6000,
        });
        // Show confirmation dialog to navigate to settings
        setTimeout(() => {
          const shouldNavigate = window.confirm(
            'WhatsApp is not configured. Would you like to go to Account Settings to configure WhatsApp now?'
          );
          if (shouldNavigate) {
            navigate('/settings');
          }
        }, 1500);
        return; // Prevent form submission
      }
    }

    if (id) {
      const endpoint = `/campaign/update-campaign/${id}`
      const res: any = await apiCall.put(endpoint, data)
      if (res.success) {
        navigate(`/campaign/triggers/${res.data?._id}`);

        // if (selectedCategory === 'Send Action') {
        //   navigate(`/templates/${selectedCategory}/${selectedSubCategory}`, { state: { campaignId: res.data?._id } })
        // } else {
        //   navigate(`/campaign/triggers/${res.data?._id}`);
        // }
      }
    } else {
      const endpoint = `/campaign/create-campaign`
      const res: any = await apiCall.post(endpoint, data)
      if (res.success) {

        if (selectedCategory === 'Send Action' && selectedSubCategory === 'Push Notification') {
          navigate(`/push-notification`, { state: { campaignId: res.data?._id , website: selectedWebsite} });
        } else {
          navigate(`/campaign/triggers/${res.data?._id}`);
        }
        // if (selectedCategory === 'Send Action') {
        //   navigate(`/templates/${selectedCategory}/${selectedSubCategory}`, { state: { campaignId: res.data?._id } });
        // } else {
        //   navigate(`/campaign/triggers/${res.data?._id}`);

        // }
      }
    }
  };



  // Save form data to localStorage immediately on every change, with expiry
  const saveFormToStorage = (field?: string, value?: any) => {
    // Don't save to localStorage when editing an existing campaign
    if (id) return;

    let formData: Record<string, any> = { ...getValues() };
    if (field && value !== undefined) {
      formData[field] = value;
    }
    saveFormWithExpiry(formData);
    if (field === 'category') {
      localStorage.setItem(CATEGORY_STORAGE_KEY, value || '');
      // console.log('[saveFormToStorage] Saved category:', value);
    }
    if (field === 'subCategory') {
      localStorage.setItem(SUBCATEGORY_STORAGE_KEY, value || '');
      // console.log('[saveFormToStorage] Saved subCategory:', value);
    }
  };

  // Restore selectedCategory and selectedSubCategory state and their logic
  useEffect(() => {
    // Only restore from localStorage if we're not editing an existing campaign
    if (!id) {
      const savedCategory = localStorage.getItem(CATEGORY_STORAGE_KEY) || '';
      //   console.log('[useEffect] campaignType loaded, savedCategory:', savedCategory, 'campaignType:', campaignType);
      if (campaignType.length > 0) {
        if (savedCategory && campaignType.some((cat: any) => cat.value === savedCategory)) {
          setSelectedCategory(savedCategory);
          setValue('category', savedCategory);
          //   console.log('[useEffect] Restored selectedCategory:', savedCategory);
        } else {
          setSelectedCategory('');
          setValue('category', '');
          //   console.log('[useEffect] Reset selectedCategory to empty');
        }
      }
    }
  }, [campaignType, setValue, id]);

  // Restore selectedSubCategory from localStorage after filteredActions loads
  useEffect(() => {
    // Only restore from localStorage if we're not editing an existing campaign
    if (!id) {
      const savedSubCategory = localStorage.getItem(SUBCATEGORY_STORAGE_KEY) || '';
      //   console.log('[useEffect] filteredActions loaded, savedSubCategory:', savedSubCategory, 'filteredActions:', filteredActions);
      if (filteredActions.length > 0) {
        if (savedSubCategory && filteredActions.some((sub: any) => sub.value === savedSubCategory)) {
          setSelectedSubCategory(savedSubCategory);
          setValue('subCategory', savedSubCategory);
          //   console.log('[useEffect] Restored selectedSubCategory:', savedSubCategory);
        } else {
          setSelectedSubCategory('');
          setValue('subCategory', '');
          //   console.log('[useEffect] Reset selectedSubCategory to empty');
        }
      }
    }
  }, [filteredActions, setValue, id]);

  // After campaignType and campaignActions are loaded, restore from localStorage and reset the form
  useEffect(() => {
    // Only restore from localStorage if we're not editing an existing campaign
    if (!id && campaignType.length > 0 && campaignActions.length > 0) {
      const loaded = loadFormWithExpiry();
      if (loaded) {
        reset(loaded); // This will update all fields, including campaignName
        if (loaded.category) setSelectedCategory(loaded.category);
        if (loaded.subCategory) setSelectedSubCategory(loaded.subCategory);
      }
    }
  }, [campaignType, campaignActions, reset, id]);


  return (
    <>
      <BackButton />
      <ToastContainer style={{ zIndex: 9999 }} />
      <div className="max-w-xl mx-auto p-6 bg-white rounded-xl shadow-md">
        <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">
          Campaign Details
        </h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Campaign Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              {...register("campaignName", { required: "Campaign Name is required" })}
              className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Enter Campaign Name"
              onChange={e => {
                saveFormToStorage('campaignName', e.target.value);
                // console.log('[onChange] campaignName:', e.target.value);
              }}
            />
            {errors.campaignName && <p className="text-red-500 text-sm mt-1">{errors.campaignName.message as string}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Website <span className="text-red-500">*</span>
            </label>
            <select
              {...register("websiteId", { required: "Website is required" })}
              value={selectedWebsite || ""}
              onChange={e => {
                setSelectedWebsite(e.target.value);
                saveFormToStorage("websiteId", e.target.value);
              }}
              className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 
   focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Select Website</option>
              {websites
                .filter(site => site.isActive)
                .map(site => (
                  <option key={site._id} value={site._id}>
                    {site.website} {site.isPrimary ? "(Primary)" : ""}
                  </option>
                ))}
            </select>

            {errors.websiteId && (
              <p className="text-red-500 text-sm mt-1">
                {errors.websiteId.message as string}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              {...register("category", { required: "Category is required" })}
              value={selectedCategory || ""}
              onChange={e => {
                setSelectedCategory(e.target.value);
                saveFormToStorage('category', e.target.value);
                // console.log('[onChange] category:', e.target.value);
              }}
              className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Select Category</option>
              {campaignType.map((category: any) => (
                <option key={category.value} value={category.value} >
                  {category.label}
                </option>
              ))}
            </select>
            {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category.message as string}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Sub Category <span className="text-red-500">*</span>
            </label>
            <select
              {...register("subCategory", { required: "Subcategory is required" })}
              value={selectedSubCategory || ""}
              onChange={e => {
                setSelectedSubCategory(e.target.value);
                saveFormToStorage('subCategory', e.target.value);
                // console.log('[onChange] subCategory:', e.target.value);
              }}
              className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Sub Category</option>
              {filteredActions.map((subcategory: any) => (
                <option key={subcategory.value} value={subcategory.value}>
                  {subcategory.label}
                </option>
              ))}
            </select>
            {errors.subCategory && <p className="text-red-500 text-sm mt-1">{errors.subCategory.message as string}</p>}
            
            {/* WhatsApp Configuration Status */}
            {selectedSubCategory === 'WhatsApp' && (
              <>
                {checkingWhatsApp ? (
                  <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center">
                      <svg className="animate-spin h-5 w-5 text-blue-600 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <p className="text-sm text-blue-700">Checking WhatsApp configuration...</p>
                    </div>
                  </div>
                ) : isWhatsAppConfigured === false ? (
                  <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-start">
                      <svg
                        className="h-5 w-5 text-yellow-600 mt-0.5 mr-2 flex-shrink-0"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-yellow-800">
                          WhatsApp Configuration Required
                        </p>
                        <p className="text-xs text-yellow-700 mt-1">
                          Please configure WhatsApp in Account Settings before creating a WhatsApp campaign.
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate('/settings')}
                          className="mt-2 text-xs text-yellow-800 underline hover:text-yellow-900 font-medium"
                        >
                          Go to Account Settings →
                        </button>
                      </div>
                    </div>
                  </div>
                ) : isWhatsAppConfigured === true ? (
                  <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-start">
                      <svg
                        className="h-5 w-5 text-green-600 mt-0.5 mr-2 flex-shrink-0"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-green-800">
                          WhatsApp is Configured
                        </p>
                        <p className="text-xs text-green-700 mt-1">
                          You can proceed with creating your WhatsApp campaign.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </div>

          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Campaign Settings</h3>

            <div className="flex items-center justify-between">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Show teaser when popup is closed
                </label>
                <p className="text-sm text-gray-600">
                  When enabled, a small teaser button will appear after the popup is closed, allowing users to reopen it.
                </p>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  {...register("showTeaser")}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  onChange={e => {
                    saveFormToStorage('showTeaser', e.target.checked);
                  }}
                />
              </div>
            </div>
          </div>
          <div className="flex justify-between gap-4">
            <button
              type="button"
              className="w-full bg-gradient-to-r from-gray-300 to-gray-400 text-gray-800 font-semibold p-3 rounded-lg hover:from-gray-400 hover:to-gray-500 transition duration-300 shadow-md flex items-center justify-center gap-2 hover:shadow-lg"
              onClick={() => {
                navigate(-1);
              }}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back
            </button>

            <button
              type="submit"
              className="w-full bg-indigo-600 text-white font-semibold p-3 rounded-lg hover:bg-indigo-700 transition duration-300"
            >
              Save and Next
            </button>
          </div>

        </form>
      </div>
    </>
  );

};

export default CampaignDetails;
