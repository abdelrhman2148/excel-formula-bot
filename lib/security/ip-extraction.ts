import { NextRequest } from 'next/server'

/**
 * Safely extract client IP address from request headers
 * Handles proxies, load balancers, and CDNs correctly
 */
export function extractClientIP(req: NextRequest): string {
  // Check for forwarded IP (most common in production)
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) {
    // x-forwarded-for can contain multiple IPs, take the first one
    const ips = forwarded.split(',').map((ip) => ip.trim())
    // Filter out private IPs and take the first public IP
    const publicIP = ips.find((ip) => {
      // Basic validation - not a private IP
      return (
        !ip.startsWith('10.') &&
        !ip.startsWith('192.168.') &&
        !ip.startsWith('172.16.') &&
        !ip.startsWith('127.') &&
        !ip.startsWith('::1') &&
        ip !== 'localhost'
      )
    })
    if (publicIP) {
      return publicIP
    }
    // Fallback to first IP if no public IP found
    return ips[0] || 'unknown'
  }

  // Check for real IP header (some proxies use this)
  const realIP = req.headers.get('x-real-ip')
  if (realIP) {
    return realIP
  }

  // Check for CF-Connecting-IP (Cloudflare)
  const cfIP = req.headers.get('cf-connecting-ip')
  if (cfIP) {
    return cfIP
  }

  // Fallback - try to get from connection (not available in serverless)
  // In serverless environments, this will be 'unknown'
  return 'unknown'
}

/**
 * Validate IP address format (basic check)
 */
export function isValidIP(ip: string): boolean {
  if (ip === 'unknown') return false
  
  // IPv4 regex
  const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/
  // IPv6 regex (simplified)
  const ipv6Regex = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/
  
  return ipv4Regex.test(ip) || ipv6Regex.test(ip)
}


