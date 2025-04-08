export const getTimeAfterHours = (hoursToAdd: any) => {
    const now = new Date(); // this will be your actual current local time
    console.log('now: ', now);
    const future = new Date(now.getTime() + hoursToAdd * 60 * 60 * 1000); // safely add hours
    const year = future.getFullYear();
    const month = String(future.getMonth() + 1).padStart(2, '0');
    const day = String(future.getDate()).padStart(2, '0');
    const hours = String(future.getHours()).padStart(2, '0');
    const minutes = String(future.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
}