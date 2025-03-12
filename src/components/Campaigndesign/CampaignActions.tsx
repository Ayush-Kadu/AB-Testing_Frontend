import React, { useEffect, useState, ChangeEvent } from "react";
import "./CampaignAction.css";

// Defining types for props
interface CampaignActionProps {
  onsiteAction: any;
  selectedOption: any;
  triggerType: any;
  setTriggerType: any;
  setOnsiteAction: any;
  scrollPercentage: any;
  setScrollPercentage: any;
  pageTime: any;
  setPageTime: any;
  setSelectedOption: any;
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
  onsiteAction,
  selectedOption,
  triggerType,
  setTriggerType,
  setOnsiteAction,
  scrollPercentage,
  setScrollPercentage,
  pageTime,
  setPageTime,
  setSelectedOption,
  setShowCloseBtn,
  setHours,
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
}) => {
  const firstSelectOptions = [
    { value: "Inline Action", label: "Inline Action" },
    { value: "Onsite Action", label: "Onsite Action" },
    { value: "Send Action", label: "Send Action" },
  ];

  const [show, setShow] = useState<boolean>(false);

  const SelectriggerSelectOptions = [
    { value: "Time On Page", label: "Time On Page" },
    { value: "scroll", label: "Scroll" },
    { value: "Exit intent", label: "Exit intent" },
    { value: "Time On Site", label: "Time On Site" },
    { value: "Intractive Sensor", label: "Intractive Sensor" },
    { value: "Date And Time", label: "Date And Time" },
  ];

  const optionsForOption2 = [
    { value: "Light Box Popup", label: "Light Box Popup" },
    { value: "Full Screen Welcome Mat", label: "Full Screen Welcome Ma" },
    { value: "Content Unlock", label: "Content Unlock" },
    { value: "Floating Bar", label: "Floating Bar" },
    { value: "Side Bar", label: "Side Bar" },
    { value: "Inline Form", label: "Inline Form" },
    { value: "Side In scroll Bar", label: "Side In scroll Bar" },
    { value: "CowntDown Timer", label: "CowntDown Timer" },
    { value: "Spin and win Coupon wheel", label: "Spin and win Coupon wheel" },
  ];

  const optionsForOption3 = [
    { value: "email", label: "Email" },
    { value: "whatsapp", label: "Whatsapp" },
    { value: "sms", label: "SMS" },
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

  const handleFirstSelectChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const selectedValue = event.target.value;
    setSelectedOption(selectedValue);
    setShowCloseBtn(true);
  };

  const handletriggerSelectChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const selectedValue = event.target.value;
    setTriggerType(selectedValue);
    setShowCloseBtn(true);
  };

  const handleOnsiteSelectChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setOnsiteAction(event.target.value);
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

  return (
    <div style={{ width: "100%" }}>
      <select onChange={handleFirstSelectChange} value={selectedOption}>
        <option value="">Campaign Type</option>
        {firstSelectOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <br />
      <br />
      {selectedOption === "Onsite Action" && (
        <select onChange={handleOnsiteSelectChange} value={onsiteAction}>
          <option value="">Select The Action</option>
          {optionsForOption2.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
      {selectedOption === "Send Action" && (
        <select onChange={handleSendSelectChange} value={sendAction}>
          <option value="">Select The Send Action</option>
          {optionsForOption3.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
      <br />
      <br />
      <select onChange={handletriggerSelectChange} value={triggerType}>
        <option value="">Select Trigger Type</option>
        {SelectriggerSelectOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <br />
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

      <button onClick={handleShow}>Add Filter</button>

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

      {show && (
        <>
          <button className="Narrowbtn" onClick={handleAddBox}>
            Narrow
          </button>
        </>
      )}

      <br />
      <br />

      {selectedOption === "Onsite Action" && (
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
