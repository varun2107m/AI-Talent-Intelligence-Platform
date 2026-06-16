export const rankingAgent = async ({ candidates }) => {
  return candidates
    .sort((a, b) => {
      const scoreA = a.evaluation.overallScore || 0;
      const scoreB = b.evaluation.overallScore || 0;

      if (scoreB !== scoreA) return scoreB - scoreA;

      const hiddenA = a.hiddenTalent.hiddenTalentScore || 0;
      const hiddenB = b.hiddenTalent.hiddenTalentScore || 0;

      return hiddenB - hiddenA;
    })
    .map((candidate, index) => ({
      ...candidate,
      rank: index + 1
    }));
};
