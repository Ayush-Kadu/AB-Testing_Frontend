import React, { useEffect, useState, ChangeEvent } from "react";
import "./CampaignAction.css";
import apiCall from "../../utils/apiInterceptor";
import { toast } from "react-toastify";
import { getTimeAfterHours } from "../../utils/helper";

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
  hours: any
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
  setTimerTime
}) => {
  const [campaignTypes, setFirstSelectOptions] = useState<any>([])
  const [campaignActions, setCampaignActions] = useState<any>([])
  const [filteredActions, setFilteredActions] = useState<any>([]);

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
      console.log('campaignType: ', campaignType);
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



  const optionsForTrafficSource = [
    { value: "Direct Traffic", label: "Direct Traffic" },
    { value: "Referral", label: "Referral" },
  ];

  const optionsForRegion = [
    { value: "Delhi", label: "Delhi" },
    { value: "Haryana", label: "Haryana" },
    { value: "Uttar Pradesh", label: "Uttar Pradesh" },
  ];

  const handleStartDateTimeChange = (e: ChangeEvent<HTMLInputElement>) => {
    setStartDate(e.target.value);
  };

  const handleEndDateTimeChange = (e: ChangeEvent<HTMLInputElement>) => {
    setEndDate(e.target.value);
  };

  const handleCampaignType = (event: ChangeEvent<HTMLSelectElement>) => {
    const selectedValue = event.target.value;
    setCampaignType(selectedValue);
    setShowCloseBtn(true);
  };

  const handleTriggerChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const selectedValue = event.target.value;
    setTriggerType(selectedValue);
    setShowCloseBtn(true);
  };

  const handleOnsiteSelectChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setCampaignAction(event.target.value);
    setShowCloseBtn(true);
  };

  const handleSendSelectChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSendAction(event.target.value);
    setShowCloseBtn(true);
  };

  const handleTrafficSourceChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setTrafficSource(event.target.value);
    setShowCloseBtn(true);
  };

  const handleRegionChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setRegion(event.target.value);
    setShowCloseBtn(true);
  };

  // const handleDaysChange = (event: ChangeEvent<HTMLSelectElement>) => {
  //   setDays(parseInt(event.target.value));
  // };

  // const handleHourChange = (event: ChangeEvent<HTMLSelectElement>) => {
  //   setHours(parseInt(event.target.value));
  // };

  // const handleMinuteChange = (event: ChangeEvent<HTMLSelectElement>) => {
  //   setMinutes(parseInt(event.target.value));
  // };

  // const handleSecondChange = (event: ChangeEvent<HTMLSelectElement>) => {
  //   setSeconds(parseInt(event.target.value));
  // };

  const startTimer = () => {
    setTimerStarted(true);
  };

  useEffect(() => {
    startTimer();
  }, []);

  const initialBoxState: Box[] = [
    {
      id: 1,
      filters: [
        {
          id: 1,
          option1: [
            "Region",
            "Id",
            "User Ip",
            "Url",
            "Ref",
            "Domain",
            "gaClientId",
            "Original Ref",
            "Organic Source",
            "User Agent",
            "Url Base",
            "UTM Source",
            "UTM Medium",
            "UTM Campaign",
            "Traffic source",
            "City",
            "State",
            "DeviceInfo",
            "DeviceType",
          ],
          option2: [
            "Contains",
            "Starts with",
            "Ends with",
            "Does not equal",
            "Does not contain",
            "Does not start with",
            "Does not end with",
            "Less than",
            "Less than or equal to",
            "Greater than",
            "Greater than or equal to",
          ],
        },
      ],
    },
  ];

  const [box, setBox] = useState<Box[]>(initialBoxState);

  const handleAddBox = () => {
    const newBox: Box = {
      id: box.length + 1,
      filters: [initialBoxState[0].filters[0]],
    };
    setBox([...box, newBox]);
  };

  const handleRemoveBox = () => {
    if (box.length > 1) {
      const updatedBox = [...box];
      updatedBox.pop();
      setBox(updatedBox);
    }
  };

  const handleAddFilter = (index: number) => {
    const newFilter = {
      id: box[index].filters.length + 1,
      option1: [
        "Region",
        "Traffic source",
        "City",
        "State",
        "UTM Source",
        "UTM Medium",
        "UTM Campaign",
      ],
      option2: [
        "Contains",
        "Starts with",
        "Ends with",
        "Does not equal",
        "Does not contain",
        "Does not start with",
        "Does not end with",
        "Less than",
        "Less than or equal to",
        "Greater than",
        "Greater than or equal to",
      ],
    };

    const updatedBox = [...box];
    updatedBox[index].filters.push(newFilter);
    setBox(updatedBox);
  };

  const handleRemoveFilter = (boxIndex: number, filterIndex: number) => {
    const updatedBox = [...box];
    updatedBox[boxIndex].filters.splice(filterIndex, 1);
    setBox(updatedBox);
  };

  const handleShow = () => {
    setShow(true);
  };

  useEffect(() => {
    const noFiltersLeft = box.every((item) => item.filters.length === 0);
    if (noFiltersLeft) {
      setShow(false);
      setBox(initialBoxState);
    }
  }, [box, initialBoxState]);




  useEffect(() => {
    if (campaignType) {
      const filtered = campaignActions.filter((action: any) => action.campaignTypeName === campaignType);
      setFilteredActions(filtered);
    } else {
      setFilteredActions([]);
    }
  }, [campaignType, campaignActions]);

  const handleTimerTime = (e: any)=>{
    const hours = e?.target.value
    const formattedTime = getTimeAfterHours(hours)
    setTimerTime(formattedTime)    
    setHours(hours)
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
        box.map((item, boxIndex) => (
          <div key={boxIndex} className="container-filter">
            {item.filters.map((filter, filterIndex) => (
              <div key={filter.id} className="filter-conatiner-option">
                <select
                  className="select-filter"
                  value={filter.option1[0]}
                  onChange={(e) => {
                    const updatedBox = [...box];
                    updatedBox[boxIndex].filters[filterIndex].option1[0] =
                      e.target.value;
                    setBox(updatedBox);
                  }}
                >
                  <option value="">Select Options</option>
                  {filter.option1.map((option, optionIndex) => (
                    <option key={optionIndex} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <select
                  className="select-filter"
                  value={filter.option2[0]}
                  onChange={(e) => {
                    const updatedBox = [...box];
                    updatedBox[boxIndex].filters[filterIndex].option2[0] =
                      e.target.value;
                    setBox(updatedBox);
                  }}
                >
                  <option value="">Conditions</option>
                  {filter.option2.map((option, optionIndex) => (
                    <option key={optionIndex} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  className="input-filter-value"
                  placeholder="enter your value"
                  value={filter.value}
                  onChange={(e) => {
                    const updatedBox = [...box];
                    updatedBox[boxIndex].filters[filterIndex].value =
                      e.target.value;
                    setBox(updatedBox);
                  }}
                />
                <button
                  className="filter-btn"
                  onClick={() => handleRemoveFilter(boxIndex, filterIndex)}
                >
                  -
                </button>
                <button
                  className="filter-btn increament-btn"
                  onClick={() => handleAddFilter(boxIndex)}
                >
                  +
                </button>
              </div>
            ))}
            {box.length > 1 && (
              <button className="Narrowbtn" onClick={() => handleRemoveBox()}>
                Remove Narrow
              </button>
            )}
          </div>
        ))}

      {/* {show && (
        <>
          <button className="Narrowbtn" onClick={handleAddBox}>
            Narrow
          </button>
        </>
      )} */}

      <br />
      <br />

      {(campaignType === "Onsite Action" || "Inline Action") && (
        <div>
          <select
            value={trafficSource}
            onChange={handleTrafficSourceChange}
          >
            {optionsForTrafficSource.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <select
            value={region}
            onChange={handleRegionChange}
          >
            {optionsForRegion.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
};
