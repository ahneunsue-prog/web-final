/* 페이지: 영화 OST 검색
   만든 사람: 안은수 (ahneunsue-prog)
   사용 API: Last.fm
   생성형 AI 사용: ChatGPT
*/

const q = document.getElementById("q");
const searchBtn = document.getElementById("searchBtn");
const result = document.getElementById("result");

// 음악 검색 함수
async function searchMusic() {
  const keyword = q.value.trim();
  const key = getKey("LASTFM_KEY");

  result.innerHTML = "";

  if (!key) {
    setState(result, "error", "API 키를 확인해주세요.");
    return;
  }

  if (!keyword) {
    setState(result, "empty", "음악 제목을 입력해주세요.");
    return;
  }

  setState(result, "loading", "음악을 검색하는 중입니다.");

  try {
    const url =
      "https://ws.audioscrobbler.com/2.0/" +
      "?method=track.search" +
      "&track=" + encodeURIComponent(keyword) +
      "&api_key=" + encodeURIComponent(key) +
      "&format=json&limit=12";

    const data = await fetchJSON(url);

    if (data.error) {
      throw new Error(data.message);
    }

    const tracks = data.results.trackmatches.track;

    if (tracks.length === 0) {
      setState(result, "empty", "검색 결과가 없습니다.");
      return;
    }

    setState(result, "done", "");

    for (const track of tracks) {
      const card = document.createElement("article");
      card.className = "card";

      card.innerHTML = `
        <h3>♫ ${escapeHTML(track.name)}</h3>
        <p>가수: ${escapeHTML(track.artist)}</p>
        <p>청취자 수: ${Number(track.listeners).toLocaleString()}명</p>
      `;

      const musicUrl = new URL(track.url);

      if (musicUrl.hostname === "www.last.fm") {
        musicUrl.protocol = "https:";

        const link = document.createElement("a");

        link.href = musicUrl.href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "음악 상세 정보";

        card.appendChild(link);
      }

      result.appendChild(card);
    }

  } catch (err) {
    setState(result, "error",
      "음악 검색 실패: " + err.message);
  }
}

// 검색 버튼
searchBtn.addEventListener("click", searchMusic);

// Enter 키 검색
q.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    searchMusic();
  }
});

// 첫 화면 안내
setState(result, "empty", "검색할 음악 제목을 입력해주세요.");