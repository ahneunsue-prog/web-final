/* 페이지: 영화 상세
   만든 사람: 안은수 (ahneunsue-prog)
   맡은 기능: 영화 상세 정보 출력
   생성형 AI 사용: 없음
*/

async function loadDetail() {
  const detail = document.getElementById("detail");
  const id = getParam("id");

  if (!id) {
    setState(detail, "error", "영화 번호가 없습니다.");
    return;
  }

  setState(detail, "loading", "영화 정보를 불러오는 중입니다.");

  try {
    const data = await fetchJSON(
      tmdbUrl("movie/" + id)
    );

    const movie = toMovie(data);

    document.title = movie.title;

    // 영화 포스터
    let poster = `
      <div class="poster-fallback">
        ${escapeHTML(movie.title[0])}
      </div>`;

    if (movie.poster !== null) {
      poster = `
        <img class="poster"
          src="${posterUrl(movie.poster, "w342")}"
          alt="${escapeHTML(movie.title)} 포스터">
      `;
    }

    // 장르
    let genres = "정보 없음";

    if (data.genres && data.genres.length > 0) {
      genres = data.genres.map(g => g.name).join(", ");
    }

    // 상영 시간
    let runtime = "정보 없음";

    if (data.runtime > 0) {
      runtime = data.runtime + "분";
    }

    // 상세 정보 출력
    detail.innerHTML = `
      ${poster}

      <div class="info">
        <h1>${escapeHTML(movie.title)}</h1>

        <p>⭐ 평점: ${movie.rating.toFixed(1)}</p>

        <p>개봉일: ${escapeHTML(movie.date || "미정")}</p>

        <p>장르: ${escapeHTML(genres)}</p>

        <p>상영 시간: ${runtime}</p>

        <h2>줄거리</h2>

        <p>${escapeHTML(movie.overview)}</p>
      </div>
    `;

    setState(detail, "done", "");

  } catch (err) {
    setState(detail, "error",
      "영화 정보를 불러오지 못했습니다: " + err.message);
  }
}

loadDetail();