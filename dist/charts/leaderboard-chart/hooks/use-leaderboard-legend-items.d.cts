import "../../../components/legend/index.cjs";
import { BaseLegendItem } from "../../../components/legend/types.cjs";
import { LeaderboardEntry } from "../../../types.cjs";
/**
 * Hook to create legend items from leaderboard data
 * @param root0                         - Configuration object
 * @param root0.data                    - Array of leaderboard entries
 * @param root0.primaryColor            - Primary color override
 * @param root0.secondaryColor          - Secondary color override
 * @param root0.withComparison          - Whether comparison data is shown
 * @param root0.withOverlayLabel        - Whether to overlay the label on top of the bar
 * @param root0.legendLabels            - Custom labels for legend items
 * @param root0.legendLabels.primary    - Label for primary period data
 * @param root0.legendLabels.comparison - Label for comparison period data
 * @return Array of legend items for the leaderboard chart
 */
export declare function useLeaderboardLegendItems({ data, primaryColor, secondaryColor, withComparison, withOverlayLabel, legendLabels }: {
  data: LeaderboardEntry[];
  primaryColor?: string;
  secondaryColor?: string;
  withComparison: boolean;
  withOverlayLabel: boolean;
  legendLabels?: {
    primary?: string;
    comparison?: string;
  };
}): BaseLegendItem[];