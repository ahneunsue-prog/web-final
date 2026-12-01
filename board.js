/* 페이지: 영화 보드
   만든 사람: 안은수 (ahneunsue-prog)
   맡은 기능: 영화 목록, 검색, 정렬, 찜, 상세 연결
   생성형 AI 사용: ChatGPT
*/

let movies = [];
let liked = loadLiked();

const board = document.getElementById("board");
const q = document.getElementById("q");
const sort = document.getElementById("sort");
const count = document.getElementById("count");
const likeCount = document.getElementById("likeCount");
const clearLikes = document.getElementById("clearLikes");

// 영화 목록 불러오기
async function loadMovies(keyword = "") {
  board.innerHTML = "";
  movies = [];
  count.textContent = 0;

  setState(board, "loading", "영화를 불러오는 중입니다.");

  try {
    let url;

    if (keyword === "") {
      url = tmdbUrl("movie/now_playing", {
        region: "KR"
      });
    } else {
      url = tmdbUrl("search/movie", {
        query: keyword
      });
    }

    const data = await fetchJSON(url);
    movies = data.results.map(toMovie);

    renderCards(getView());

  } catch (err) {
    setState(board, "error",
      "영화를 불러오지 못했습니다: " + err.message);
  }
}

// 영화 정렬
function sortBy(list, type) {
  const result = [...list];

  if (type === "rating") {
    result.sort((a, b) => b.rating - a.rating);
  }

  if (type === "title") {
    result.sort((a, b) =>
      a.title.localeCompare(b.title, "ko"));
  }

  if (type === "year") {
    result.sort((a, b) =>
      String(b.date || b.year || "").localeCompare(
        String(a.date || a.year || "")
      ));
  }

  return result;
}

// 정렬 조건 적용
function getView() {
  return sortBy(movies, sort.value);
}

// 영화 카드 출력
function renderCards(list) {
  let html = "";

  for (const m of list) {
    let poster = `
      <div class="poster-fallback">
        ${escapeHTML(m.title[0])}
      </div>`;

    if (m.poster) {
      poster = `
        <img class="poster"
          src="${posterUrl(m.poster, "w342")}"
          alt="${escapeHTML(m.title)} 포스터">`;
    }

    let rating = "평점 없음";

    if (m.rating > 0) {
      rating = m.rating.toFixed(1);
    }

    const isLiked = liked.includes(m.id);
    const heart = isLiked ? "♥" : "♡";

    html += `
      <article class="card" data-id="${m.id}">

        <a class="movie-link"
           href="./detail.html?id=${m.id}">
          ${poster}
          <span class="badge">${rating}</span>
          <h2>${escapeHTML(m.title)}</h2>
          <p class="year">
            ${m.year || "개봉일 미정"}
          </p>
        </a>

        <button type="button"
                class="detail-btn"
                data-id="${m.id}">
          상세 보기
        </button>

        <button type="button"
                class="like-btn"
                data-id="${m.id}"
                aria-label="영화 찜"
                aria-pressed="${isLiked}">
          ${heart}
        </button>

      </article>
    `;
  }

  board.innerHTML = html;
  count.textContent = list.length;
  likeCount.textContent = liked.length;

  if (list.length === 0) {
    setState(board, "empty", "검색 결과가 없습니다.");
  } else {
    setState(board, "done", "");
  }
}

// Enter 키로 영화 검색
q.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    loadMovies(q.value.trim());
  }
});

// 정렬 변경
sort.addEventListener("change", function() {
  renderCards(getView());
});

// 상세 보기 및 찜 기능
board.addEventListener("click", function(event) {

  const detailBtn = event.target.closest(".detail-btn");

  if (detailBtn) {
    const id = detailBtn.dataset.id;

    window.location.href =
      "./detail.html?id=" + encodeURIComponent(id);

    return;
  }

  const likeBtn = event.target.closest(".like-btn");

  if (!likeBtn) {
    return;
  }

  const id = Number(likeBtn.dataset.id);

  if (liked.includes(id)) {
    liked = liked.filter(item => item !== id);
  } else {
    liked.push(id);
  }

  saveLiked(liked);
  renderCards(getView());
});

// 찜 모두 지우기
clearLikes.addEventListener("click", function() {
  liked = [];
  saveLiked(liked);
  renderCards(getView());
});

// 처음 화면 실행
likeCount.textContent = liked.length;
loadMovies();