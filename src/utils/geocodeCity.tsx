

export const getLatLngForCity = async (cityName: string) => {
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?city=${encodeURIComponent(cityName)}&format=json`
        );
        const data = await response.json();

        if (data && data.length > 0) {
            const { lat, lon } = data[0];
            return { lat: parseFloat(lat), lng: parseFloat(lon) };
        }
    } catch (error) {
        console.error(`Error fetching coordinates for ${cityName}:`, error);
    }
    return null;
};
