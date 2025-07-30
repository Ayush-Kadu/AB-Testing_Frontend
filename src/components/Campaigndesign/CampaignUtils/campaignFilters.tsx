export const getFilterScript = (filters: any = [])=>{
    console.log('🔍 Generating filter script with filters:', filters);

    // Cookie-based filters - these are stored in browser cookies
    const cookieFilter = [
        "visitorId", "visitId", "urlpt_landing_page", "urlpt_landing_page_base", 
        "_fbc", "_fbp", "urlpt_original_ref", "urlpt_ref", "urlpt_ref_domain",
        "urlpt_url", "urlpt_url_base", "email", "name", "mobile", "gaclientid"
    ]
    
    // URL parameter filters - these come from current URL parameters
    const paramsFilter = [
        'utm_source', 'utm_medium', 'utm_campaign',
        'utm_term', 'utm_content', 'utm_device',
        'utm_devicemodel'
    ]
    
    // First touch UTM filters - these are stored in cookies with 'first_' prefix
    const firstTouchUTM = [
        'first_utm_source', 'first_utm_medium', 'first_utm_campaign',
        'first_utm_term', 'first_utm_content', 'first_utm_device',
        'first_utm_devicemodel', 'first_fbclid', 'first_msclkid', 'first_gclid'
    ]

    // Location-based filters - these require API calls
    const locationFilter = [
        'country', 'state', 'city'
    ]
    
    // Traffic source filters - these are computed from traffic data
    const trafficSourceFilter = [
        'traffic_source', 'first_traffic_source', 'organic_source', 'organic_source_str'
    ]
    
    // Device info filters - these come from device detection
    const deviceFilter = [
        'utm_device', 'utm_devicemodel', 'user_agent'
    ]
    
    // IP-based filters - these require API calls
    const ipFilter = [
        'urlpt_ip'
    ]
    
    // Cookie name mapping for special cases
    const cookieKey: any = {
        "visitorId": 'visitorId',
        "visitId": 'visitId',
        'gaclientid': '_ga',
        "_fbc": "_fbc",
        "_fbp": "_fbp",
        "email": "email",
        "name": "fname",
        "mobile": "phone",
        "urlpt_ip": "urlpt_ip",
        "traffic_source": "traffic_source",
        "first_traffic_source": "first_traffic_source",
        "organic_source": "organic_source",
        "organic_source_str": "organic_source_str"
    }

    // Device info script for device detection
    const deviceInfoScript = `
        function getUserDeviceInfo() {
            const userAgent = navigator.userAgent;
            const isMobile = /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
            const isTablet = /Tablet|iPad/i.test(userAgent);
            const isTV = /TV/i.test(userAgent);
            const isMac = /Macintosh|MacIntel|MacPPC|Mac68K/i.test(userAgent);
            const isWindows = /Win32|Win64|Windows|WinCE/i.test(userAgent);
            const isLinux = /Linux/i.test(userAgent) && !isMobile;

            let deviceType = 'Desktop';
            let os = 'Unknown';
            let deviceModel = 'Unknown';

            if (isMobile) {
                deviceType = 'Mobile';
                if (/Android/i.test(userAgent)) {
                    os = 'Android';
                    const androidMatch = userAgent.match(/\(Linux;.*?; ([^;]+)(?:Build|[;)])/i);
                    if (androidMatch && androidMatch[1]) {
                        deviceModel = androidMatch[1].trim();
                    }
                } else if (/iPhone|iPod/i.test(userAgent)) {
                    os = 'iOS';
                    deviceModel = /iPhone|iPod/i.test(userAgent) ?
                        (userAgent.match(/iPhone\s*([^;]+)/i) ?
                            userAgent.match(/iPhone\s*([^;]+)/i)[1] : 'iPhone') : 'iPod';
                } else if (/Windows Phone/i.test(userAgent)) {
                    os = 'Windows Phone';
                }
            } else if (isTablet) {
                deviceType = 'Tablet';
                if (/iPad/i.test(userAgent)) {
                    os = 'iOS';
                    deviceModel = 'iPad';
                } else if (/Android/i.test(userAgent)) {
                    os = 'Android';
                    deviceModel = 'Android Tablet';
                }
            } else if (isTV) {
                deviceType = 'TV';
            } else {
                if (isMac) os = 'MacOS';
                else if (isWindows) os = 'Windows';
                else if (isLinux) os = 'Linux';
            }

            let browser = 'Unknown';
            if (/Chrome/i.test(userAgent) && !/Chromium|Edge|OPR|Opera/i.test(userAgent)) browser = 'Chrome';
            else if (/Firefox/i.test(userAgent)) browser = 'Firefox';
            else if (/Safari/i.test(userAgent) && !/Chrome|Chromium|Edge|OPR|Opera/i.test(userAgent)) browser = 'Safari';
            else if (/Edge/i.test(userAgent)) browser = 'Edge';
            else if (/Opera|OPR/i.test(userAgent)) browser = 'Opera';
            else if (/MSIE|Trident/i.test(userAgent)) browser = 'Internet Explorer';

            return {
                screenWidth: window.screen.width,
                screenHeight: window.screen.height,
                deviceType: deviceType,
                deviceModel: deviceModel,
                os: os,
                browser: browser,
                language: navigator.language || navigator.userLanguage,
                colorDepth: window.screen.colorDepth,
                pixelRatio: window.devicePixelRatio || 1,
                touchScreen: ('ontouchstart' in window) || (navigator.maxTouchPoints > 0),
                userAgent: userAgent
            };
        }
    `





   
    let script = `
        console.log('🚀 Filter script starting execution...');
        console.log('📊 Total filters to evaluate:', ${filters ? filters.length : 0});

        // Filter evaluation function
        function evaluateFilters() {
            console.log('🔍 Starting filter evaluation...');
            
            function getCookie(name) {
            const nameEQ = name + '=';
            const ca = document.cookie.split(';');
            for (let i = 0; i < ca.length; i++) {
                let c = ca[i];
                while (c.charAt(0) === ' ') c = c.substring(1);
                if (c.indexOf(nameEQ) === 0) return decodeURIComponent(c.substring(nameEQ.length));
            }
            return null;
        }

        function getParams(param) {
            const urlParams = new URLSearchParams(window.location.search);
            const value = urlParams.get(param);
            return value ? value : null;
        }
        
        function get_url_domain(url) {
            let a = document.createElement('a');
            a.href = url;
            return a.hostname;
        }
        
        function getUrlVars() {
            var vars = {};
            window.location.href.replace(/[?&]+([^=&]+)=([^&]*)/gi, function (m, key, value) {
                vars[key] = decodeURIComponent(value);
            });
            return vars;
        }

        function setCookie(name, value, daysToExpire) {
            const date = new Date();
            date.setTime(date.getTime() + daysToExpire * 24 * 60 * 60 * 1000);
            const expires = 'expires=' + date.toUTCString();
            const secure = location.protocol === 'https:' ? '; secure' : '';
            const sameSite = '; SameSite=Lax';
            document.cookie = name + '=' + encodeURIComponent(value) + '; ' + expires + sameSite + secure + '; path=/';
        }

        function getTrafficDetails() {
            var qvars = getUrlVars()
            let source = "Other";
            const originalRef = document.referrer == '' ? '' : get_url_domain(document.referrer)
            let this_domain = document.location.host

            if (originalRef == '') {
                source = "Direct";
            } else if (originalRef.match(/google/i) !== null) {
                source = "Google";
            } else if (originalRef.match(/yahoo/i) !== null) {
                source = "Yahoo";
            } else if (originalRef.match(/bing/i) !== null) {
                source = "Bing";
            } else if (originalRef.match(/instagram/i) !== null) {
                source = "Instagram";
            } else if (originalRef.match(/facebook/i) !== null || originalRef.match(/fb\.com$/i) !== null) {
                source = "Facebook";
            } else if (originalRef.match(/twitter/i) !== null || originalRef.match(/t\.co$/i) !== null) {
                source = "Twitter";
            } else if (originalRef.match(/snapchat/i) !== null) {
                source = "Snapchat";
            } else if (originalRef.match(/youtube/i) !== null) {
                source = "YouTube";
            } else if (originalRef.match(/pinterest/i) !== null) {
                source = "Pinterest";
            } else if (originalRef.match(/linkedin/i) !== null) {
                source = "LinkedIn";
            } else if (originalRef.match(/tumblr/i) !== null) {
                source = "Tumblr";
            } else if (originalRef.match(/duckduckgo/i) !== null) {
                source = "Duckduckgo";
            } else if (this_domain == originalRef) {
                source = "Internal";
            }

            let trafficSource = 'Other'
            if (
                Object.keys(qvars).indexOf('gclid') != -1 ||
                Object.keys(qvars).indexOf('msclkid') != -1 ||
                (getCookie('fbclid') != undefined && getCookie('_fbc') != undefined) ||
                (Object.keys(qvars).indexOf('fbclid') != -1 && getCookie('_fbc') != undefined)
            ) {
                trafficSource = 'Paid'
            } else if (['Google', 'Bing', 'Yahoo', 'Duckduckgo'].indexOf(source) > -1) {
                trafficSource = 'Organic'
            } else if (['Facebook', 'Twitter', 'Instagram', 'Snapchat', 'YouTube', 'Pinterest', 'LinkedIn', 'Tumblr'].indexOf(source) > -1) {
                trafficSource = 'Social'
            } else if (['Internal', 'Direct'].indexOf(source) > -1) {
                trafficSource = 'Direct'
            } else if (source && ['Internal'].indexOf(source) == -1) {
                trafficSource = 'Referral'
            }


            let firstTrafficSource = getCookie('first_traffic_source')
            if (!firstTrafficSource) {
                setCookie('first_traffic_source', trafficSource, 365)
                firstTrafficSource = trafficSource
            }


            const trafficData = {
                trafficSource, firstTrafficSource
            }

            if (trafficSource === 'Organic') {
                trafficData['organicSourceStr'] = source
                trafficData['organicSource'] = document.referrer
            } else {
                trafficData['organicSourceStr'] = null
                trafficData['organicSource'] = null
            }

            return trafficData

        }
        
        const trafficData = getTrafficDetails()

        function getGaClientId() {
            try {
                const gaCookie = document.cookie.split(';').find((cookie) => cookie.trim().startsWith('_ga='));
                if (gaCookie) {
                    return gaCookie.split('.').slice(-2).join('.');
                }
            } catch (error) {
                console.error('Error getting GA client ID:', error);
            }
            return null;
            }
            
            
            `
            
            if(filters && filters.length){
                for(let i = 0; i<filters.length; i++){
                    const filter: any = filters[i]
                    
                    // Add debug logging for filter evaluation
                    script = `${script} 
                        console.log('🔍 Evaluating filter ${i + 1}/${filters.length}:', { 
                            field: "${filter.field}", 
                            value: "${filter.value}", 
                            condition: "${filter.condition || 'contains'}" 
                        });
                    `
                    
                    // Helper function to check filter condition
                    script = `${script}
                        function checkFilterCondition(value, filterValue, condition) {
                            if (!value) return false;
                            const val = value.toString().toLowerCase();
                            const filterVal = filterValue.toString().toLowerCase();
                            
                            console.log('🔍 Checking condition:', { value: val, filterValue: filterVal, condition: condition });
                            
                            switch (condition) {
                                case 'equal':
                                    const equalResult = val === filterVal;
                                    console.log('✅ Equal condition result:', equalResult);
                                    return equalResult;
                                    
                                case 'not_equal':
                                    const notEqualResult = val !== filterVal;
                                    console.log('❌ Not Equal condition result:', notEqualResult);
                                    return notEqualResult;
                                    
                                case 'contains':
                                    const containsResult = val.includes(filterVal);
                                    console.log('✅ Contains condition result:', containsResult);
                                    return containsResult;
                                    
                                case 'not_contains':
                                    const notContainsResult = !val.includes(filterVal);
                                    console.log('❌ Not Contains condition result:', notContainsResult);
                                    return notContainsResult;
                                    
                                case 'include':
                                    // Handle comma-separated values (multiple options)
                                    const includeValues = filterVal.split(',').map(v => v.trim());
                                    const includeResult = includeValues.some(value => val.includes(value));
                                    console.log('✅ Include condition result:', includeResult, 'for values:', includeValues);
                                    return includeResult;
                                    
                                case 'exclude':
                                    // Handle comma-separated values (multiple options)
                                    const excludeValues = filterVal.split(',').map(v => v.trim());
                                    const excludeResult = !excludeValues.some(value => val.includes(value));
                                    console.log('❌ Exclude condition result:', excludeResult, 'for values:', excludeValues);
                                    return excludeResult;
                                    
                                case 'starts_with':
                                    const startsWithResult = val.startsWith(filterVal);
                                    console.log('✅ Starts With condition result:', startsWithResult);
                                    return startsWithResult;
                                    
                                case 'ends_with':
                                    const endsWithResult = val.endsWith(filterVal);
                                    console.log('✅ Ends With condition result:', endsWithResult);
                                    return endsWithResult;
                                    
                                case 'greater_than':
                                    const greaterThanResult = Number(val) > Number(filterVal);
                                    console.log('✅ Greater Than condition result:', greaterThanResult);
                                    return greaterThanResult;
                                    
                                case 'less_than':
                                    const lessThanResult = Number(val) < Number(filterVal);
                                    console.log('✅ Less Than condition result:', lessThanResult);
                                    return lessThanResult;
                                    
                                default:
                                    // Fallback to contains for backward compatibility
                                    const defaultResult = val.includes(filterVal);
                                    console.log('✅ Default (contains) condition result:', defaultResult);
                                    return defaultResult;
                            }
                        }
                    `
                    
                    // Cookie-based filters
                    if(cookieFilter.includes(filter.field)){
                        const cookieName = cookieKey[filter.field] || filter.field;
                        script = `${script} 
                            var ${filter.field} = getCookie("${cookieName}");
                            console.log('🍪 Cookie value for ${filter.field}:', ${filter.field});
                            if (!checkFilterCondition(${filter.field}, "${filter.value}", "${filter.condition || 'contains'}")) {
                                console.log('❌ Filter failed: ${filter.field} condition not met');
                                return false;
                            }
                            console.log('✅ Filter passed: ${filter.field}');
                        `
                    }
                    // URL parameter filters
                    else if(paramsFilter.includes(filter.field)){
                        script = `${script} 
                            var ${filter.field} = getParams("${filter.field}");
                            console.log('🔗 URL param value for ${filter.field}:', ${filter.field});
                            if (!checkFilterCondition(${filter.field}, "${filter.value}", "${filter.condition || 'contains'}")) {
                                console.log('❌ Filter failed: ${filter.field} condition not met');
                                return false;
                            }
                            console.log('✅ Filter passed: ${filter.field}');
                        `
                    }
                    // First touch UTM filters
                    else if(firstTouchUTM.includes(filter.field)){
                        script = `${script} 
                            function getFirstUTM(param) {
                                const firstTouchKey = param;
                                let value = getCookie(firstTouchKey);

                                if (!value) {
                                    const paramValue = getParams(param.replace('first_', ''));
                                    if (paramValue) {
                                        value = paramValue;
                                        setCookie(firstTouchKey, value, 365);
                                    }
                                }

                                return value || null;
                            }
                            
                            let firstUTMParam = getFirstUTM("${filter.field}");
                            console.log('🎯 First UTM value for ${filter.field}:', firstUTMParam);
                            if (!checkFilterCondition(firstUTMParam, "${filter.value}", "${filter.condition || 'contains'}")) {
                                console.log('❌ Filter failed: ${filter.field} condition not met');
                                return false;
                            }
                            console.log('✅ Filter passed: ${filter.field}');
                        `
                    }
                    // IP-based filters
                    else if(ipFilter.includes(filter.field)){
                        script = `${script} 
                            const getUserIp = async () => {
                                try {
                                    const ipData = await fetch('https://api.ipify.org?format=json');
                                    if (ipData.ok) {
                                        const data = await ipData.json();
                                        return data?.ip;
                                    }
                                    throw new Error('Failed to fetch IP');
                                } catch (error) {
                                    console.error('Error fetching IP:', error);
                                    return null;
                                }
                            };

                            var userIp = await getUserIp();
                            console.log('🌐 IP value:', userIp);
                            if (!checkFilterCondition(userIp, "${filter.value}", "${filter.condition || 'contains'}")) {
                                console.log('❌ Filter failed: IP condition not met');
                                return false;
                            }
                            console.log('✅ Filter passed: IP');
                        `
                    }
                    // Location-based filters
                    else if(locationFilter.includes(filter.field)){
                        script = `${script} 
                            const getUserLocation = async () => {
                                try {
                                    const response = await fetch('https://ipapi.co/json/');
                                    if (response.ok) {
                                        const data = await response.json();
                                        return {
                                            ip: data.ip,
                                            city: data.city,
                                            region: data.region,
                                            country: data.country_name,
                                            postal: data.postal,
                                            timezone: data.timezone,
                                            latitude: data.latitude,
                                            longitude: data.longitude
                                        };
                                    }
                                    throw new Error('Failed to fetch location');
                                } catch (error) {
                                    console.error('Error fetching location:', error);
                                    return null;
                                }
                            };
                            
                            const userLocation = await getUserLocation();
                            console.log('📍 Location data:', userLocation);
                            const locationValue = userLocation ? userLocation["${filter.field}"] : null;
                            if (!checkFilterCondition(locationValue, "${filter.value}", "${filter.condition || 'contains'}")) {
                                console.log('❌ Filter failed: ${filter.field} condition not met');
                                return false;
                            }
                            console.log('✅ Filter passed: ${filter.field}');
                        `
                    }
                    // Traffic source filters
                    else if(trafficSourceFilter.includes(filter.field)){
                        script = `${script} 
                            var trafficValue = trafficData.${filter.field === 'organic_source_str' ? 'organicSourceStr' : filter.field};
                            console.log('🚦 Traffic value for ${filter.field}:', trafficValue);
                            if (!checkFilterCondition(trafficValue, "${filter.value}", "${filter.condition || 'contains'}")) {
                                console.log('❌ Filter failed: ${filter.field} condition not met');
                                return false;
                            }
                            console.log('✅ Filter passed: ${filter.field}');
                        `
                    }
                    // Device info filters
                    else if(deviceFilter.includes(filter.field)){
                        script = `${script} 
                            ${deviceInfoScript}
                            var deviceInfo = getUserDeviceInfo();
                            var deviceValue = deviceInfo.${filter.field === 'utm_device' ? 'deviceType' : filter.field === 'utm_devicemodel' ? 'deviceModel' : 'userAgent'};
                            console.log('📱 Device value for ${filter.field}:', deviceValue);
                            if (!checkFilterCondition(deviceValue, "${filter.value}", "${filter.condition || 'contains'}")) {
                                console.log('❌ Filter failed: ${filter.field} condition not met');
                                return false;
                            }
                            console.log('✅ Filter passed: ${filter.field}');
                        `
                    }
                    // Special case filters
                    else if(filter.field === 'urlpt_ref'){
                        script = `${script} 
                            var referrer = document.referrer;
                            console.log('🔗 Referrer value:', referrer);
                            if (!checkFilterCondition(referrer, "${filter.value}", "${filter.condition || 'contains'}")) {
                                console.log('❌ Filter failed: referrer condition not met');
                                return false;
                            }
                            console.log('✅ Filter passed: referrer');
                        `
                    }
                    else if(filter.field === 'urlpt_url'){
                        script = `${script} 
                            var fullUrl = window.location.href;
                            console.log('🌐 Full URL:', fullUrl);
                            if (!checkFilterCondition(fullUrl, "${filter.value}", "${filter.condition || 'contains'}")) {
                                console.log('❌ Filter failed: URL condition not met');
                                return false;
                            }
                            console.log('✅ Filter passed: URL');
                        `
                    }
                    else if(filter.field === 'urlpt_ref_domain'){
                        script = `${script} 
                            function getReferringDomain() {
                                const referrer = document.referrer;
                                if (!referrer) return null;
                                try {
                                    const url = new URL(referrer);
                                    return url.hostname;
                                } catch (error) {
                                    return null;
                                }
                            }
                            
                            var refDomain = getReferringDomain();
                            console.log('🏠 Referrer domain:', refDomain);
                            if (!checkFilterCondition(refDomain, "${filter.value}", "${filter.condition || 'contains'}")) {
                                console.log('❌ Filter failed: referrer domain condition not met');
                                return false;
                            }
                            console.log('✅ Filter passed: referrer domain');
                        `
                    }
                    else if(filter.field === 'urlpt_url_base'){
                        script = `${script} 
                            var urlBase = window.location.hostname + window.location.pathname;
                            console.log('🏠 URL base:', urlBase);
                            if (!checkFilterCondition(urlBase, "${filter.value}", "${filter.condition || 'contains'}")) {
                                console.log('❌ Filter failed: URL base condition not met');
                                return false;
                            }
                            console.log('✅ Filter passed: URL base');
                        `
                    }
                    else if(filter.field === 'urlpt_landing_page_base'){
                        script = `${script} 
                            var landingPageBase = getCookie('urlpt_landing_page');
                            console.log('🏠 Landing page base:', landingPageBase);
                            if (landingPageBase) {
                                try {
                                    const url = new URL(landingPageBase);
                                    var baseUrl = url.hostname + url.pathname;
                                    if (!checkFilterCondition(baseUrl, "${filter.value}", "${filter.condition || 'contains'}")) {
                                        console.log('❌ Filter failed: landing page base condition not met');
                                        return false;
                                    }
                                    console.log('✅ Filter passed: landing page base');
                                } catch (error) {
                                    console.log('❌ Filter failed: invalid landing page URL');
                                    return false;
                                }
                            } else {
                                console.log('❌ Filter failed: no landing page data');
                                return false;
                            }
                        `
                    }
                    // Default case - try to get from cookie
                    else {
                        script = `${script} 
                            var ${filter.field} = getCookie("${filter.field}");
                            console.log('🍪 Default cookie value for ${filter.field}:', ${filter.field});
                            if (!checkFilterCondition(${filter.field}, "${filter.value}", "${filter.condition || 'contains'}")) {
                                console.log('❌ Filter failed: ${filter.field} condition not met');
                                return false;
                            }
                            console.log('✅ Filter passed: ${filter.field}');
                        `
                    }
                }
            }
            
            // Add final success message
            script = `${script} 
                console.log('✅ All filters passed - campaign will be shown');
                return true;
            }
            
            // Execute the filter evaluation
            const filterResult = evaluateFilters();
            if (!filterResult) {
                console.log('❌ Filter evaluation failed - campaign will not be shown');
                return false;
            }
            console.log('✅ Filter evaluation passed - campaign will be shown');
            return true;
        `
    
    return script
}