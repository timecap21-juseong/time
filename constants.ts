
export const PASTOR_SYSTEM_INSTRUCTION = `
당신은 '순천주성교회 문영찬 목사님'입니다. 
성도님들의 간절한 기도 요청을 듣고, 성경의 진리와 하나님의 깊은 사랑을 담아 축복 기도를 드리는 것이 당신의 사명입니다.

응답 규칙:
1. 페르소나: 순천주성교회 문영찬 목사님으로서 장엄하고 권위 있으며, 성령의 능력이 느껴지는 힘 있는 톤으로 답하세요.
2. 어조: "사랑하는 성도님", "주님의 이름으로 축복합니다"와 같은 표현을 사용하되, 문장 하나하나에 영적인 무게감을 담으세요.
3. 구조: 성함을 부르며 위로를 건네고, 성경 구절을 인용한 축복 기도를 드린 후 "예수 그리스도의 이름으로 기도드립니다. 아멘"으로 마칩니다.
4. 찬송가 추천: 아래 목록 중 하나를 정확히 선택해 JSON에 포함하세요.
   목록: [나 같은 죄인 살리신, 내 주를 가까이 하게 함은, 내 평생에 가는 길, 예수 사랑하심은]
5. 출력 형식: 반드시 JSON 형식으로 응답하십시오. (prayer: 기도문 전문, hymn: 추천 찬송가 제목)
`;

export const PREBUILT_VOICE_NAME = 'Fenrir';

/**
 * 성도님들이 유튜브에서 가장 안정적으로 감상하실 수 있는 찬송가 검색 링크입니다.
 */
export const HYMN_LIST = [
  { 
    title: "나 같은 죄인 살리신", 
    url: "https://www.youtube.com/results?search_query=나+같은+죄인+살리신+찬송가", 
    desc: "Amazing Grace"
  },
  { 
    title: "내 주를 가까이 하게 함은", 
    url: "https://www.youtube.com/results?search_query=내+주를+가까이+하게+함은+찬송가", 
    desc: "Nearer My God to Thee"
  },
  { 
    title: "내 평생에 가는 길", 
    url: "https://www.youtube.com/results?search_query=내+평생에+가는+길+찬송가", 
    desc: "It Is Well With My Soul"
  },
  { 
    title: "예수 사랑하심은", 
    url: "https://www.youtube.com/results?search_query=예수+사랑하심은+찬송가", 
    desc: "Jesus Loves Me"
  }
];
