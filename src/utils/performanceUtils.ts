/**
 * Performance Utility Functions
 * Helper functions for calculating runner performance metrics
 */

export interface PerformanceResult {
  rii: number;
  currentPace: number;
  status: 'outperforming' | 'underperforming' | 'matching' | 'invalid';
}

/**
 * Calculates the Relative Improvement Index (RII).
 * Formula: RII = PB_pace / Current_pace
 * 
 * Pace is defined as time taken per distance unit.
 * For example, if pace is measured in seconds per meter (or minutes per km),
 * a lower numerical value means a faster run.
 * 
 * Logic:
 * - RII > 1: Outperforming personal best (current pace is faster / less time per distance)
 * - RII < 1: Underperforming personal best (current pace is slower / more time per distance)
 * - RII = 1: Exactly matching personal best
 * 
 * @param personalBestPace - The personal best pace (e.g., seconds per meter)
 * @param currentDistance - Current distance covered so far (e.g., in meters)
 * @param elapsedTime - Elapsed time so far (e.g., in seconds)
 * @returns PerformanceResult containing the RII, calculated current pace, and status interpretation
 */
export function calculateRII(
  personalBestPace: number,
  currentDistance: number,
  elapsedTime: number
): PerformanceResult {
  // Handle edge cases: division by zero or invalid inputs
  if (currentDistance <= 0 || elapsedTime <= 0 || personalBestPace <= 0) {
    return {
      rii: 0,
      currentPace: 0,
      status: 'invalid',
    };
  }

  // Calculate current pace (time / distance)
  const currentPace = elapsedTime / currentDistance;

  // Calculate Relative Improvement Index
  const rii = personalBestPace / currentPace;

  // Determine status based on RII value
  let status: PerformanceResult['status'] = 'matching';
  
  if (rii > 1) {
    status = 'outperforming'; 
  } else if (rii < 1) {
    status = 'underperforming';
  }

  return {
    rii,
    currentPace,
    status,
  };
}