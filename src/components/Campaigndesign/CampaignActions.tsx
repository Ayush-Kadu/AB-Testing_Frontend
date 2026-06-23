import React, { useEffect, useState, ChangeEvent, useRef } from "react";
import "./CampaignAction.css";
import apiCall from "../../utils/apiInterceptor";
import { toast } from "react-toastify";
import { getTimeAfterHours } from "../../utils/helper";
import { useParams } from "react-router-dom";


// Defining types for props
interface CampaignActionProps {
  campaignAction: any;
  campaignType: any;
  triggerType: any;
  setTriggerType: any;
  setCampaignAction: any;
  scrollPercentage: any;
  setScrollPercentage: any;
  pageTime: any;
  setPageTime: any;
  setCampaignType: any;
  setShowCloseBtn: any;
  setHours: any;
  setMinutes: any;
  setSeconds: any;
  setDays: any;
  setTimerStarted: any;
  setSendAction: any;
  sendAction: any;
  startDate: any;
  setStartDate: any;
  endDate: any;
  setEndDate: any;
  trafficSource: any;
  setTrafficSource: any;
  region: any;
  setRegion: any;
  timerTime: any;
  setTimerTime: any
  hours: any,
  filters: any,
  setFilters: any;
  templateName: any;
  setTemplateName: any;
  selectedTemplate: any;
  setSelectedTemplate: any;
}

interface Filter {
  id: number;
  option1: any[];
  option2: any[];
  value?: any;
}


interface Box {
  id: number;
  filters: Filter[];
}

export const CampaignAction: React.FC<CampaignActionProps> = ({
  campaignAction,
  campaignType,
  triggerType,
  setTriggerType,
  setCampaignAction,
  scrollPercentage,
  setScrollPercentage,
  pageTime,
  setPageTime,
  setCampaignType,
  setShowCloseBtn,
  setHours,
  hours,
  setMinutes,
  setSeconds,
  setDays,
  setTimerStarted,
  setSendAction,
  sendAction,
  setStartDate,
  setEndDate,
  trafficSource,
  setTrafficSource,
  region,
  setRegion,
  timerTime,
  setTimerTime,
  filters,
  setFilters,
  templateName,
  setTemplateName,
  selectedTemplate,
  setSelectedTemplate
}) => {
  const [campaignTypes, setFirstSelectOptions] = useState<any>([])
  const [campaignActions, setCampaignActions] = useState<any>([])
  const [filteredActions, setFilteredActions] = useState<any>([]);
  const [filteredTemplate, setFilteredTemplate] = useState<any>([])
  const templatesRef = useRef<any[]>([])
  const { id } = useParams<{ id: any }>();


  useEffect(() => {
    setShow(true)
  }, [id])

  const defFilter = {
    field: '',
    condition: '',
    value: ''
  }

  const getType = async () => {
    try {
      const campaignType: any = await apiCall.get('/campaign/get-campaign-type')
      if (campaignType.success) {
        setFirstSelectOptions(campaignType.data || [])
      }
    } catch (error) {
      toast.error('Error fetching package details.');
    }
  }

  const getTAction = async () => {
    try {
      const campaignType: any = await apiCall.get('/campaign/get-campaign-action')
      if (campaignType.success) {
        setCampaignActions(campaignType.data || [])
      }
    } catch (error) {
      toast.error('Error fetching package details.');
    }
  }

  useEffect(() => {
    getType()
    getTAction()
  }, [])

  const [show, setShow] = useState<boolean>(false);

  const SelectriggerSelectOptions = [
    { value: "Time On Page", label: "Time On Page" },
    { value: "scroll", label: "Scroll" },
    { value: "Exit intent", label: "Exit intent" },
    { value: "Time On Site", label: "Time On Site" },
    { value: "Intractive Sensor", label: "Intractive Sensor" },
    { value: "Date And Time", label: "Date And Time" },
  ];

  const templateData: any = [
    { value: "lightBoxPopUpDefault", label: "Light Box Pop Up Default", subType: "Light Box Popup" },
    { value: "welcomeMat", label: "Full Screen Welcome Mat", subType: "Full Screen Welcome Mat" },
    { value: "contentUnlock", label: "Content Unlock", subType: "Content Unlock" },
    { value: "floatingBar", label: "Floating Bar", subType: "Floating Bar" },
    { value: "sideBar", label: "Side Bar", subType: "Side Bar" },
    { value: "countDownTimer", label: "CountDown Timer", subType: "CowntDown Timer" },
    { value: "spinAndWin", label: "Spin and win Coupon wheel", subType: "Spin and win Coupon wheel" },
  ]

  const handleStartDateTimeChange = (e: ChangeEvent<HTMLInputElement>) => {
    setStartDate(e.target.value);
  };

  const handleEndDateTimeChange = (e: ChangeEvent<HTMLInputElement>) => {
    setEndDate(e.target.value);
  };

  const handleCampaignType = (event: ChangeEvent<HTMLSelectElement>) => {
    const selectedValue = event.target.value;
    setCampaignType(selectedValue);
    setFilteredTemplate([])
    setCampaignAction('')
    setTemplateName('')
    setShowCloseBtn(true);
  };

  const handleTriggerChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const selectedValue = event.target.value;
    setTriggerType(selectedValue);
    setShowCloseBtn(true);
  };

  const handleOnsiteSelectChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value
    const allTemplates = templatesRef.current

    const templates = allTemplates.filter((el: any) => el.subCategory === value)
    setFilteredTemplate(templates)
    setCampaignAction(value);
    setTemplateName('')

    setShowCloseBtn(true);
  };



  const startTimer = () => {
    setTimerStarted(true);
  };

  useEffect(() => {
    startTimer();
  }, []);

  const handleShow = () => {
    setShow(true);
    setFilters([defFilter])
  };


  useEffect(() => {
    if (campaignType) {
      const filtered = campaignActions.filter((action: any) => action.campaignTypeName === campaignType);
      setFilteredActions(filtered);
    } else {
      setFilteredActions([]);
    }
  }, [campaignType, campaignActions]);

  const handleTimerTime = (e: any) => {
    const hours = e?.target.value
    const formattedTime = getTimeAfterHours(hours)
    setTimerTime(formattedTime)
    setHours(hours)
  }

  const [dropDownData, setDropDownData] = useState<any>([])

  const getFilters = async () => {
    try {
      const filters: any = await apiCall.get('filters')
      if (filters.success) {
        setDropDownData(filters.data)
      }
    } catch (error) {
      console.log('error: ', error);

    }
  }

  useEffect(() => {
    getFilters()
  }, [])

  const addFilters = () => {
    setFilters((prev: any) => [...prev, defFilter])
  }

  const removeFilter = (index: number) => {
    setFilters((prev: any) => prev.filter((_: any, i: any) => i !== index));
  };

  const handleFilterChange = (index: any, e: any) => {
    const value = e.target.value
    setFilters((prev: any) =>
      prev.map((item: any, i: any) =>
        i === index ? { ...item, field: value } : item
      )
    );

  }

  const handleValueChanges = (index: any, e: any) => {
    const value = e.target.value
    setFilters((prev: any) =>
      prev.map((item: any, i: any) =>
        i === index ? { ...item, value: value } : item
      )
    );
  }

  const fetchTemplates = async () => {
    try {
      const templates: any = await apiCall.get('templates/get-templates')
      if (templates.success) {
        templatesRef.current = templates.data
      }
    } catch (error) {
      console.log('error: ', error);

    }
  }

  useEffect(() => {
    fetchTemplates()
  }, [])

  const handleSelectTemplate = (templates: any) => {
    setTemplateName(templates?.templateName)
    setSelectedTemplate(templates)
  }


  return (
    <div style={{ width: "100%" }}>
      <select
        onChange={handleCampaignType}
        value={campaignType}
        className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">Campaign Type</option>
        {campaignTypes.map((option: any) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <br />
      <br />

      <select
        onChange={handleOnsiteSelectChange}
        value={campaignAction}
        className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">Select The Action</option>
        {filteredActions.map((option: any) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <br />
      <br />

      {templateName ? (
        <button
          onClick={() => setTemplateName("")}
          className="px-4 py-2 bg-indigo-500 text-white rounded-md hover:bg-blue-600 transition"
        >
          Change Template
        </button>
      ) : (
        <div
          className={`w-full border border-gray-300 rounded-md p-2 ${filteredTemplate.length > 2 ? "max-h-60 overflow-y-auto" : ""
            }`}
        >
          {filteredTemplate.length === 0 ? (
            <p className="text-center text-gray-500">
              {campaignAction
                ? "No template available for selected action"
                : "Please select action to see templates"}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {filteredTemplate.map((option: any) => (
                <div
                  onClick={() => handleSelectTemplate(option)}
                  key={option._id}
                  className={`cursor-pointer border-2 rounded-md p-1 transition ${templateName === option.templateName ? "border-blue-500" : "border-transparent"
                    }`}
                >
                  <img
                    src={option.previewImage}
                    alt={option.label}
                    className="w-full rounded-md"
                  />
                  <p className="text-center mt-1 text-sm">{option.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>

      )}

      <br />
      {campaignType === 'Onsite Action' && (
        <>
          <br />
          <select
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            onChange={handleTriggerChange}
            value={triggerType}>
            <option value="">Select Trigger Type</option>
            {SelectriggerSelectOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <br />
        </>
      )}
      <br />


      {campaignAction === 'CowntDown Timer' && (
        <>

          <input
            type="number"
            value={hours}
            onChange={(e) => handleTimerTime(e)}
            className="w-full p-2.5 border border-gray-300 rounded-md text-base"
            placeholder="Enter hours"
          />
          <span>24 hours = 1 day</span>
          <br />
        </>
      )}

      <br />




      {triggerType === "Time On Page" && (
        <input
          onChange={(e) => setPageTime(e.target.value)}
          value={pageTime}
          type="Number"
          placeholder="Time On Page in Sec"
        />
      )}
      {triggerType === "scroll" && (
        <input
          value={scrollPercentage}
          onChange={(e) => setScrollPercentage(e.target.value)}
          type="Number"
          placeholder="Page Scroll In Percentage"
        />
      )}
      {triggerType === "Time On Site" && (
        <input
          onChange={(e) => setPageTime(e.target.value)}
          type="Number"
          placeholder="Time On Site in Sec"
        />
      )}
      {triggerType === "Date And Time" && (
        <>
          <label>Start Date and Time:</label>
          <input
            onChange={handleStartDateTimeChange}
            type="datetime-local"
            placeholder="Start Date and Time"
          />
          <label>End Date and Time:</label>
          <input
            onChange={handleEndDateTimeChange}
            type="datetime-local"
            placeholder="End Date and Time"
          />
        </>
      )}

      <button
        style={{
          padding: '10px 20px',
          backgroundColor: '#5856d6',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer'
        }}
        onClick={handleShow}
      >
        Add Filter
      </button>

      {show &&
        filters?.map((_: any, boxIndex: any) => (
          <div
            key={boxIndex}
            className="container-filter p-4 border rounded-md shadow-sm mb-4 w-full flex flex-col gap-4"
          >
            {/* Row 1 - Dropdowns */}
            <div className="flex gap-4 w-full">
              <select
                className="border border-gray-300 rounded-md p-2 flex-1"
                value={filters[boxIndex]?.field}
                onChange={(e) => handleFilterChange(boxIndex, e)}
              >
                <option value="">Select Field</option>
                {dropDownData.map((item: any, index: number) => (
                  <option key={index} value={item.value}>
                    {item.display}
                  </option>
                ))}
              </select>


              {/* <select
                className="border border-gray-300 rounded-md p-2 flex-1"
                value={filters[boxIndex].conditionDisplay}
                onChange={(e) => handleConditionChange(boxIndex, e)}
              >
                <option value="">Select Condition</option>
                {filterCondition.map((condition) => (
                  <option key={condition.value} value={condition.value}>
                    {condition.label}
                  </option>
                ))}
              </select> */}
            </div>

            {/* Row 2 - Input + Buttons */}
            <div className="flex gap-4 w-full items-center">
              <input
                onChange={(e) => handleValueChanges(boxIndex, e)}
                type="text"
                value={filters[boxIndex].value || ''}
                placeholder="Enter value"
                className="border border-gray-300 rounded-md p-2 flex-1"
              />

              <button
                className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                onClick={addFilters}
              >
                +
              </button>

              <button
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                onClick={() => removeFilter(boxIndex)}
              >
                –
              </button>
            </div>
          </div>
        ))}

      <br />
      <br />

    </div>
  );
};
