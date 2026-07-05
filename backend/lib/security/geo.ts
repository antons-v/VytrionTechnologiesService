
export interface GeoData {
    city: string | null;
    country: string | null;
}

/**
 * Get location data from an IP address
 */
export function getGeoFromIp(ip: string): GeoData {
    if (!ip || ip === '::1' || ip === '127.0.0.1') {
        return { city: 'Local', country: 'Local' };
    }

    // Handle forwarded IPs
    const targetIp = ip.split(',')[0].trim();
    const geoip = require('geoip-lite');
    const geo = geoip.lookup(targetIp);

    if (!geo) {
        return { city: 'Unknown', country: 'Unknown' };
    }

    return {
        city: geo.city || 'Unknown',
        country: geo.country || 'Unknown'
    };
}
