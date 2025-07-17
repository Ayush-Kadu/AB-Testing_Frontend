import React, { useEffect, useState } from 'react';
import apiCall from '../../utils/apiInterceptor';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { toast, ToastContainer } from 'react-toastify';
import { ArrowRight, FileText, CheckCircle, Trash2, RotateCcw } from 'lucide-react';
import Swal from 'sweetalert2';

const DraftTemplatesTable: React.FC = () => {
  const [drafts, setDrafts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const user = useSelector((state: RootState) => state.user.user);
  
  // Filter states
  const [campaignType, setCampaignType] = useState<any>([]);
  const [campaignActions, setCampaignActions] = useState<any>([]);
  const [selectedCategory, setSelectedCategory] = useState<any>('');
  const [selectedSubCategory, setSelectedSubCategory] = useState<any>('');
  const [filteredActions, setFilteredActions] = useState<any>([]);
  const [searchTerm, setSearchTerm] = useState<any>('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);

  useEffect(() => {
    fetchDrafts();
    getType();
    getAction();
    // eslint-disable-next-line
  }, []);

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 1500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch drafts when filters change
  const depArray = [selectedCategory, selectedSubCategory, debouncedSearchTerm];
  useEffect(() => {
    fetchDrafts();
  }, depArray);

  // Update filtered actions when category changes
  useEffect(() => {
    setSelectedSubCategory('');

    const getUniqueActions = (actions: any[]) => {
      const seen = new Set();
      return actions.filter(action => {
        if (seen.has(action.value)) return false;
        seen.add(action.value);
        return true;
      });
    };

    if (selectedCategory) {
      const filtered = campaignActions.filter(
        (action: any) => action.campaignTypeName === selectedCategory
      );
      setFilteredActions(getUniqueActions(filtered));
    } else {
      setFilteredActions(getUniqueActions(campaignActions));
    }
  }, [selectedCategory, campaignActions]);

  const fetchDrafts = async () => {
    setLoading(true);
    try {
      const queryParams: string[] = [];

      if (selectedCategory) queryParams.push(`category=${selectedCategory}`);
      if (selectedSubCategory) queryParams.push(`subCategory=${selectedSubCategory}`);
      if (debouncedSearchTerm) queryParams.push(`name=${debouncedSearchTerm}`);

      const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
      const endpoint = `/templates/get-draft-templates${queryString}`;

      const res: any = await apiCall.get(endpoint);
      if (res.success) {
        setDrafts(res.data);
      } else {
        toast.error('Failed to fetch draft templates');
      }
    } catch (err: any) {
      console.error('Error fetching draft templates:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to fetch draft templates';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getType = async () => {
    try {
      const campaignType: any = await apiCall.get('/campaign/get-campaign-type');
      if (campaignType.success) {
        setCampaignType(campaignType.data || []);
      }
    } catch (error) {
      console.log('error: ', error);
    }
  };

  const getAction = async () => {
    try {
      const campaignType: any = await apiCall.get('/campaign/get-campaign-action');
      if (campaignType.success) {
        setCampaignActions(campaignType.data || []);
      }
    } catch (error) {
      console.log('error: ', error);
    }
  };

  // Add reset function
  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedSubCategory('');
  };

  const handleApprove = async (id: string, templateName: string) => {
    const result = await Swal.fire({
      title: 'Approve Template?',
      text: `Are you sure you want to approve and publish "${templateName}"?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, Approve!',
      cancelButtonText: 'Cancel',
      reverseButtons: true
    });

    if (result.isConfirmed) {
      try {
        // Show loading state
        Swal.fire({
          title: 'Approving...',
          text: 'Please wait while we approve the template.',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        const res: any = await apiCall.put(`/templates/approve-template/${id}`);
        
        if (res.success) {
          Swal.fire({
            title: 'Approved!',
            text: 'Template has been approved and published successfully.',
            icon: 'success',
            confirmButtonColor: '#10b981'
          });
          fetchDrafts();
        } else {
          Swal.fire({
            title: 'Error!',
            text: 'Failed to approve template. Please try again.',
            icon: 'error',
            confirmButtonColor: '#ef4444'
          });
        }
      } catch (err) {
        Swal.fire({
          title: 'Error!',
          text: 'An error occurred while approving the template.',
          icon: 'error',
          confirmButtonColor: '#ef4444'
        });
      }
    }
  };

  if (user?.role !== 'admin') {
    return <div className="p-8 text-center text-red-500">Access denied.</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
          <FileText className="w-6 h-6 mr-2 text-blue-600" /> Draft Templates
        </h1>

        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 mb-6">
          <div className="flex flex-col md:flex-row flex-grow items-start md:items-center gap-4">
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              type="text"
              placeholder="Search..."
              className="border border-gray-300 rounded-md px-4 py-2 w-full md:w-60"
            />

            <select 
              className="border border-gray-300 rounded-md px-4 py-2 w-full md:w-40"
              onChange={(e) => setSelectedCategory(e.target.value)}
              value={selectedCategory || ""}
            >
              <option value="">Select Category</option>
              {campaignType?.map((el: any) => (
                <option key={el._id} value={el.value}>
                  {el.label}
                </option>
              ))}
            </select>

            <select 
              className="border border-gray-300 rounded-md px-4 py-2 w-full md:w-40"
              onChange={(e) => setSelectedSubCategory(e.target.value)}
              value={selectedSubCategory || ""}
            >
              <option value="">Select Subcategory</option>
              {filteredActions?.map((el: any) => (
                <option key={el._id} value={el.value}>
                  {el.label}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={handleResetFilters}
            className="inline-flex items-center px-4 py-2 border border-red-200 text-sm font-medium rounded-md text-red-700 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200 shadow-sm hover:shadow-md"
            title="Clear all filters"
          >
            <RotateCcw size={16} className="mr-2" />
            Reset
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : drafts.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <p className="text-gray-500">No draft templates found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {drafts.map((template: any) => (
              <div key={template._id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-lg transition-shadow duration-300">
                <div className="relative h-48 bg-gray-200">
                  {template.previewImage ? (
                    <img src={template.previewImage} alt={template.templateName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-500">No Preview</div>
                  )}
                  <div className="absolute top-2 right-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Draft</span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-1 line-clamp-2 leading-tight">{template.templateName}</h3>
                  <div className="text-xs text-gray-500 mb-2">{template.subCategory}</div>
                  <div className="text-sm text-gray-600 mb-2 line-clamp-2">{template.description}</div>
                  <div className="flex justify-between items-center mt-4 pt-3 border-t border-gray-100">
                    <span className="text-sm text-gray-500">
                     <b> draft on</b>: {template.createdAt ? new Date(template.createdAt).toLocaleDateString() : 'No date'}
                    </span>
                    <button
                      className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                      onClick={() => handleApprove(template._id, template.templateName)}
                    >
                      Approve <CheckCircle size={16} className="ml-1" />
                    </button>
                  </div>
                  <div className="mt-2 text-xs text-gray-400">
                    By: {template.createdBy?.firstName && template.createdBy?.lastName 
                      ? `${template.createdBy.firstName} ${template.createdBy.lastName} (${template.createdBy.email})`
                      : 'Template Manager'
                    }
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DraftTemplatesTable; 