// Listing labels, parser keys and saved structures keep their original values.
// Translate display text only. English is the default on a fresh origin.
const strings = {
  "치수 확인": "Fit check",
  "가구를 선택해 네 방향의 여유 폭을 확인하고, 줄자로 두 점 사이를 재거나 실측 폭과 비교하고, PNG로 저장하세요.": "Select furniture to inspect gaps on all four sides. Tap two points with the tape measure, check a measured gap or save the plan as a PNG.",
  "HouseSim · 3D 투어와 가구 배치": "HouseSim · 3D tours and furniture layouts",
  "실내 3D 공간. 드래그해 시선을 돌리고 바닥을 눌러 이동합니다.": "3D tour. Drag to look around and click the floor to move.",
  "실제 매물 사진": "Listing photos",
  "이전 사진": "Previous photo",
  "다음 사진": "Next photo",
  "매물 변경": "Switch home",
  "보기 방식": "View mode",
  "실내 투어": "Tour",
  "입체도": "3D plan",
  "가구 배치": "Furnish",
  "사진": "Photos",
  "매물 링크 추가": "Add a listing link",
  "매물 추가": "Add home",
  "채광과 기존 가구": "Daylight & fixtures",
  "채광": "Sun",
  "조명 끄기": "Turn off lights",
  "매물 정보 및 조작법": "About this home and controls",
  "정보와 조작법": "About & controls",
  "전체 화면": "Full screen",
  "실사 비교": "Compare",
  "중문 닫기": "Close divider",
  "창밖 보기": "View outside",
  "가구 놓기": "Furnish",
  "평면도": "Floor plan",
  "평면도. 원하는 지점을 눌러 이동합니다.": "Floor plan. Click a point to go there.",
  "이동 스틱": "Joystick",
  "사진 기반 3D 재구성": "3D model from photos",
  "공간 바로가기": "Jump to a room",
  "확대": "Zoom in",
  "축소": "Zoom out",
  "눈높이 변경": "Eye height",
  "시점 초기화": "Reset view",
  "가구 편집": "Arrange furniture",
  "실행 취소": "Undo",
  "가구 모두 비우기": "Clear all furniture",
  "실제 제품 찾기": "Find real products",
  "침대 + PC + 서랍장": "Starter set",
  "추천 배치": "Auto layout",
  "위에서 보기": "Top view",
  "빈집 비교": "Hide items",
  "걸어보기": "Walk",
  "가구를 끌어 이동 · 빈 곳을 드래그해 회전": "Drag furniture to move it. Drag empty space to rotate.",
  "공간을 준비하고 있어요": "Preparing your home…",
  "HouseSim · 내 공간": "HouseSim · My homes",
  "닫기": "Close",
  "매물을 선택하거나 새 집을 둘러보세요.": "Choose a saved home or add a new one.",
  "매물 링크로 시작하기": "Start with a listing",
  "매물 주소": "Listing URL",
  "직방 · 네이버 지도에서 선택한 매물 주소": "Zigbang or Naver listing URL",
  "3D 투어 만들기": "Build 3D tour",
  "네이버 지도에서 매물 상세창을 연 주소도 사용할 수 있어요. 전용면적이나 사진을 자동으로 불러올 수 없는 경우 아래에서 보완하세요.": "Paste the URL with a listing open on the Naver map. If details are unavailable, add the floor area or photos below.",
  "직접 입력하거나 사진 추가하기": "Enter details or add photos",
  "매물 설명을 붙여 넣으면 전용면적과 구조를 찾아요": "Paste a description to extract area and room type",
  "매물 설명": "Listing description",
  "이름": "Name",
  "새 공간": "New home",
  "구조": "Layout",
  "오픈형 원룸": "Open studio",
  "분리형 원룸": "Split studio",
  "투룸": "2 rooms",
  "3룸": "3 rooms",
  "4룸": "4 rooms",
  "5룸": "5 rooms",
  "전용면적 ㎡": "Usable area (m²)",
  "예시 21.7": "e.g. 21.7",
  "실내 폭 m (선택)": "Width in m (optional)",
  "자동 추정": "Estimate",
  "사진 선택": "Add photos",
  "가장 넓은 실내 사진을 먼저 선택하세요. 면적과 폭에 따라 방 개수와 구조는 달라질 수 있어요. 사진과 배치는 현재 브라우저에 저장돼요.": "Start with your widest interior shot. Area and width affect the layout. Your photos and furniture stay in this browser.",
  "입력한 정보로 만들기": "Build from details",
  "이렇게 둘러보세요": "How to explore",
  "바닥이나 공간 이름을 누르면 바로 이동합니다. 드래그해 둘러보고 WASD와 방향키, 휴대폰 이동 스틱으로 걸어보세요. 눈 모양 버튼은 눈높이를 바꿉니다.": "Click the floor or a room name to jump there. Drag to look around. Walk with WASD, arrow keys or the joystick. Use the eye button to change height.",
  "회전과 확대가 가능합니다. 바닥을 누르면 해당 위치로 들어갑니다.": "Drag to orbit, scroll or pinch to zoom, and tap the floor to step inside.",
  "가구를 추가한 뒤 끌어서 옮기세요. 가로와 깊이를 cm로 바꾸거나 90도씩 회전할 수 있습니다. 고정한 가구는 추천할 때도 그대로 둡니다. 배치는 매물별로 이 브라우저에 자동 저장됩니다.": "Add and drag furniture. Edit its dimensions in cm or rotate by 90°. Locked items stay in place. Layouts save automatically for each home in this browser.",
  "현재 선택한 가구의 크기와 주요 통로를 확인해 서로 다른 안을 최대 3개 제시합니다. 적용하기 전에 비교할 수 있습니다. 문이 회전하는 공간이나 서랍을 끝까지 여는 여유는 실측해 주세요.": "Compare up to three arrangements based on furniture sizes and walkways. Check door swings and drawer clearance in person.",
  "실사 비교 (보정된 사진이 있는 공간만)": "Photo comparison (matched photos only)",
  "원본과 3D 화면 사이의 경계선을 밀어 보세요. 카메라 위치를 맞춘 사진에서는 내 가구를 합성하거나 예시 가구 세 개를 볼 수 있어요. 사진 합성은 촬영 당시의 배경과 추정한 깊이를 사용해요. 커튼과 식탁처럼 원본에 찍힌 물건은 움직이지 않습니다.": "Slide across the photo to compare it with the model. Preview your furniture or three example pieces. Depth is estimated. Objects in the original photo stay in place.",
  "이케아 제품명·품번이나 쇼핑몰 링크로 검색하세요. 제조사 외곽 치수와 제품 사진을 확인하고 배치할 수 있어요. 한샘몰 및 지원 쇼핑몰은 공개된 정보만 읽습니다. 이미지에만 적힌 치수는 직접 입력해 주세요. 단색 배경의 정면·오른쪽 사진이나 24MB 이하의 GLB도 사용할 수 있습니다.": "Search by IKEA name, item number or a supported store URL. Check exterior dimensions before placement. Enter dimensions manually when they only appear in images. Import front and right photos on a plain background or a self-contained GLB up to 24 MB.",
  "시각과 방향, 맞은편 건물이 가리는 각도를 조절해 직접 햇빛이 드는 곳을 비교하세요. 채광은 맑은 날을 가정한 추정입니다. 가구 조작은 사진에서 확인한 구조를 따릅니다.": "Adjust time, orientation and obstructions to compare estimated direct sunlight under clear skies. Some fixtures can move where the photos suggest they would.",
  "재구성 기준": "How this model was made",
  "원본 매물 보기": "View original listing",
  "제품 및 3D 모델 출처": "Product and 3D credits",
  "도면": "Plan",
  "도룡하우스디어반 B동 35B 재구성 평면도": "Doryong House D Urban B · 35B floor plan",
  "욕실 문 닫기": "Close bath door",
  "매물 사진": "Listing photos",
  "매물 사진 목록": "All listing photos",
  "번 사진": "Photo",
  "이동": "Go",
  "35B · 추정 도면": "35B · Estimated plan",
  "네이버 원본 ↗": "View on Naver ↗",
  "번 매물 사진": "Listing photo",
  "투어로 돌아가기": "Back to tour",
  "여기서 3D 보기": "View in 3D",
  "드래그해 회전  ·  바닥을 눌러 들어가기": "Drag to orbit · Click the floor to enter",
  "드래그해 둘러보기  ·  스틱으로 이동": "Drag to look · Use the stick to walk",
  "바닥 클릭으로 바로 이동　·　WASD로 걷기": "Click floor to jump · WASD to walk",
  "중문": "Divider",
  "욕실 문": "Bath door",
  "열기": "Open",
  "침실": "Bedroom",
  "거실": "Living",
  "주방": "Kitchen",
  "현관": "Entry",
  "욕실": "Bath",
  "창가": "Window",
  "둘러보기": "Tour",
  "조명 켜기": "Turn lights on",
  "눈높이": "Eye height",
  "브라우저의 전체 화면 기능을 사용해 주세요": "Use your browser’s full-screen option.",
  "전체 화면 해제": "Exit full screen",
  "네이버 35B 평면도 기반 · 치수 추정": "35B floor plan · Estimated dimensions",
  "면적 기반 추정 · 실측 필요": "Estimated from area · Check measurements",
  "예시 공간 · 치수 추정": "Example · Estimated size",
  "사진 기반 3D · 욕실 입구 추정": "Photo model · Bath entrance estimated",
  "사진 기반 3D · 현관 구조 추정": "Photo model · Entry estimated",
  "3D를 지원하는 브라우저에서 실내 투어를 열어 주세요": "Open HouseSim in a WebGL 2 browser.",
  "입체로 보기": "3D view",
  "업무": "Work",
  "수납": "Storage",
  "생활": "Living",
  "전체": "All",
  "이 브라우저에서는 배치가 임시로만 유지됩니다.": "This layout will only last for this session.",
  "자리가 부족해요. 다른 가구를 옮겨 보세요.": "No room here. Move an item to free up space.",
  "고정을 먼저 해제하세요.": "Unlock this item first.",
  "이 자리에 맞지 않아요. 여유 있는 쪽으로 옮겨 주세요.": "This spot is too tight. Try another.",
  "가로": "Width",
  "깊이": "Depth",
  "높이": "Height",
  "90도 회전": "Rotate 90°",
  "색상 변경": "Change color",
  "고정 해제": "Unlock",
  "위치 고정": "Lock position",
  "선택 가구 삭제": "Delete item",
  "고정을 해제한 뒤 삭제해 주세요.": "Unlock before deleting.",
  "배치됨": "Placed",
  "가구를 선택해 추가하세요.": "Choose furniture to add.",
  "고정": "Locked",
  "선택": "Select",
  "추가": "Add",
  "동선 중심": "Easy access",
  "창가 활용": "Window light",
  "넓은 바닥": "Open center",
  "미리보기 중 · 적용 전에는 저장되지 않습니다": "Preview only · Apply to save",
  "개": "items",
  "가구 보기": "Show items",
  "가지": "layouts",
  "이 배치 적용": "Apply layout",
  "현관과 욕실로 가는 길을 비웠어요.": "Clear paths to the entry and bathroom.",
  "책상 중앙에서 창까지 약": "Desk to window ≈",
  "m예요.": "m",
  "창가와 가구 간격을 고려했어요.": "Balances light and clearance.",
  "가구를 벽 쪽으로 모아 가운데를 비워요.": "Furniture along the walls leaves the center open.",
  "가구": "Furniture",
  "개　·　위치 고정": "items · Locked",
  "추천 배치를 저장했습니다": "Layout saved",
  "가구를 숨긴 상태입니다": "Furniture hidden",
  "선택된 가구는 위치가 고정되어 있습니다": "This item is locked.",
  "가구를 선택해 추가하세요": "Select an item to add.",
  "옮길 가구의 고정을 해제해 주세요.": "Unlock the items you want to move.",
  "가구와 통로를 확인하는 중…": "Checking furniture and walkways…",
  "모든 가구가 들어갈 다른 배치를 찾지 못했습니다.": "No other layout fits all of your furniture.",
  "벽·가구와 겹치거나 통로가 막혀 원위치로 돌렸어요.": "Overlap or blocked path. Restored the last position.",
  "놓아서 배치 · 1cm 단위": "Release to place · 1 cm steps",
  "여기에는 놓을 수 없어요": "Doesn’t fit here",
  "배치를 비웠어요. 실행 취소로 복원할 수 있어요.": "Layout cleared. Undo to restore it.",
  "기존 행거 3단 서랍": "Built-in drawer unit",
  "도로 쪽 창": "Street window",
  "침실 끝창": "Bedroom end window",
  "실제 전망 사진": "Listing view",
  "사선 창 롤블라인드": "Angled window blind",
  "네이버 35B 평면도에 맞춘 침실과 ㄷ자 주방입니다. 사진은 참고용이며 붙박이 수납장과 주방 아일랜드는 고정했어요.": "The bedroom and U-shaped kitchen follow the 35B floor plan. Built-in storage and the kitchen island stay fixed.",
  "사진 속 행거 안 서랍을 분리할 수 있다고 가정합니다. 고정 여부는 현장에서 확인하세요.": "The drawer unit may be removable. Check the actual fitting first.",
  "주방 보조 식탁": "Pull-out table",
  "커튼": "Curtains",
  "보조 식탁은 바퀴와 레일을 따라 움직인다고 가정했어요. 이동 가능 길이는 추정치입니다.": "The table is modeled on wheels and rails. Travel distance is estimated.",
  "채광과 공간": "Daylight & fixtures",
  "시간별 채광": "Sunlight",
  "기존 가구와 전망": "Fixtures & view",
  "오전": "Morning",
  "정오": "Noon",
  "오후": "Afternoon",
  "재생": "Play",
  "기준 창 방향": "Window facing",
  "위치": "Location",
  "도로 쪽 측면 창 기준": "Street side",
  "침실 끝창 기준": "Bedroom end",
  "각도 · 유리 · 앞 건물 보정": "Orientation, glass & obstructions",
  "창 방위각": "Window azimuth",
  "앞 건물 가림각": "Obstruction angle",
  "유리 투과율": "Glass transmission",
  "위도": "Latitude",
  "경도": "Longitude",
  "맑은 날과 수평 지평선을 가정합니다. 앞 건물의 높이와 거리, 유리 특성은 현장에 맞게 조정하세요. 막대는 창에 닿는 빛의 상대량이며 실측 조도가 아닙니다.": "Assumes a clear sky and level horizon. Adjust the obstruction and glass to suit the site. Bars show relative light at the window. Actual illuminance may vary.",
  "NOAA 태양 위치 계산식": "NOAA solar calculations",
  "기본 설정 복원": "Reset settings",
  "열고 닫기": "Open & close",
  "창밖 풍경": "Window view",
  "이 예시의 창에는 기본 하늘색을 적용했어요. 시간에 따른 밝기와 색은 추정입니다.": "This demo uses a sky color with estimated brightness throughout the day.",
  "중층으로만 안내된 매물입니다. 호실 전망은 확인되지 않아 밝은 유리로 표현했습니다.": "The listing only indicates a middle floor. Bright glazing stands in for the unknown view.",
  "불투명한 창으로 외부 풍경이 보이지 않아요. 직접 찍은 사진을 넣어 창밖을 비교할 수 있습니다.": "Opaque glass obscures the view. Upload your own photo to try a different outlook.",
  "직접 찍은 사진을 창에 맞춰 보세요. 외부 풍경 정보가 없으면 유리만 표현합니다.": "Use your own photo as a view. Without one the model shows the glass.",
  "전망 사진 넣기": "Upload a view",
  "원래 유리": "Reset glass",
  "붙박이장, 벽걸이 가전, 주방과 욕실 설비는 고정했습니다.": "Built-ins, mounted appliances, kitchen and bathroom fittings stay fixed.",
  "북": "N",
  "북동": "NE",
  "동": "E",
  "남동": "SE",
  "남": "S",
  "남서": "SW",
  "서": "W",
  "북서": "NW",
  "직접 설정": "Custom",
  "매물 지역": "Listing location",
  "기본 지역": "Default",
  "직접 입력": "Custom",
  "일출": "Sunrise",
  "한국 시각": "Korea time",
  "일몰": "Sunset",
  "기본 조명 사용 중": "Default lighting",
  "해가 진 시간대": "Sun below horizon",
  "커튼에 가려져 있어요": "Covered by curtains",
  "앞 건물에 가림": "Blocked by a building",
  "직사광이 거의 없는 각도": "Little direct sun",
  "침실 사선 창": "Angled bedroom window",
  "거실 창": "Living room window",
  "으로 햇빛이 들어와요": "gets direct sunlight",
  "태양 고도": "Sun elevation",
  "° · 방위각": "° · Azimuth",
  "실내등 끄기": "Lights off",
  "실내등 켜기": "Lights on",
  "채광 끄기": "Sun off",
  "채광 켜기": "Sun on",
  "매물상": "Listed",
  "창": "Window",
  "안방": "Main bedroom",
  "기준": "facing",
  "방향 미확인 · 남향 가정": "Unknown orientation · South assumed",
  "· 기준 창 추정": "· Reference estimated",
  "· 사선 창에 적용": "· Angled window",
  "· 위치 확인 필요": "· Verify location",
  "/  현재": "/ Now",
  "약": "≈",
  "cm 돌출": "cm extended",
  "% 닫음": "% closed",
  "행거에 서랍 되돌리기": "Return drawers to rack",
  "행거 서랍 분리해서 옮기기": "Move drawers out of rack",
  "멈춤": "Pause",
  "서랍을 옮길 공간이 부족합니다.": "No space to move the drawers.",
  "서랍을 분리했어요. 드래그해서 옮기세요.": "Drawers detached. Drag to move.",
  "서랍을 행거 안으로 되돌렸어요.": "Drawers returned to the rack.",
  "이 세션에 직접 올린 전망 사진을 적용했어요.": "Showing your uploaded view for this session.",
  "사진을 열지 못했습니다.": "Unable to open photo.",
  "가구나 통로와 겹쳐 식탁을 꺼낼 수 없어요.": "Furniture or a walkway blocks the table.",
  "침대": "Bed",
  "책상": "Desk",
  "서랍장": "Drawers",
  "의자": "Chair",
  "선반·책장": "Shelving",
  "옷장": "Wardrobe",
  "소파": "Sofa",
  "테이블": "Table",
  "식탁": "Dining",
  "협탁": "Nightstand",
  "조명": "Lighting",
  "기타": "Other",
  "내 제품": "My items",
  "검색": "Search",
  "3D 예시": "3D demo",
  "한샘몰 검색": "Hanssem",
  "사진 · 치수 입력": "Photos & size",
  "GLB 가져오기": "Import GLB",
  "목록": "Results",
  "제품 사진": "Product photo",
  "드래그해 돌려보기": "Drag to rotate",
  "상품 페이지": "Store page",
  "단위": "Units",
  "인치": "Inches",
  "제품 정보 · 사진 · 모델 설정": "Product details, photos & model",
  "종류·치수로 모델링": "Model from dimensions",
  "사진 윤곽으로 입체화": "Model from silhouettes",
  "원본 GLB": "Original GLB",
  "색상": "Color",
  "GLB 선택": "Choose GLB",
  "정면 사진": "Front photo",
  "오른쪽 사진": "Right side",
  "상품 사진 사용": "Use product photo",
  "단색 배경에서 정면과 우측면을 곧게 찍은 사진의 윤곽을 교차해 외형을 추정해요. 정면만 쓰면 같은 두께로 돌출돼요.": "Use straight-on front and right photos on a plain background. With one photo the silhouette extrudes to a uniform depth.",
  "내 제품 저장": "Save item",
  "집에 배치": "Place in room",
  "쇼핑몰 정보를 확인할 수 없어요.": "Store information unavailable.",
  "모델을 열 수 없어요. 24MB 이하 GLB를 선택해 주세요.": "Select a GLB up to 24 MB.",
  "Sheen Chair · 벨벳 의자": "Sheen Chair · Velvet",
  "Wayfair · 3D 예시": "Wayfair · 3D demo",
  "제품 참고 사진": "Reference image",
  "3D 모델": "3D model",
  "제품 치수를 입력해 주세요": "Enter product dimensions",
  "직접 추가하는 제품": "Custom product",
  "GLB · 샘플": "GLB · Demo",
  "GLB · 원본 형상": "GLB · Original mesh",
  "사진 2장 · 윤곽 추정": "2 photos · Estimated shape",
  "정면 · 윤곽 추정": "Front · Estimated shape",
  "상품 치수 · 외형 재구성": "Product size · Approximate shape",
  "치수 · 외형 추정": "Estimated dimensions & shape",
  "정면 변경": "Change front",
  "우측면 제거": "Remove side",
  "가로·깊이·높이를 확인해 주세요. 각 변은 2~600cm까지 입력할 수 있어요.": "Check width, depth and height. Each must be 2–600 cm.",
  "정면 사진을 먼저 선택해 주세요.": "Choose the front photo first.",
  "예상 천장 높이": "Estimated ceiling",
  "cm를 고려하면 높이가 맞지 않아요.": "cm · Too tall",
  "현재 배치에서 벽·가구·통로를 피해 놓을 자리가 없어요.": "No free spot clear of walls, furniture and walkways.",
  "배치 가능 · 바닥": "Fits · Footprint",
  "㎡ · 천장까지 약": "m² · Headroom ≈",
  "원본 비율 확인 · 드래그해 회전": "Check proportions · Drag to rotate",
  "이 모델은 열 수 없어요. 사진이나 치수로 진행해 주세요.": "Model unavailable. Enter dimensions or use photos.",
  "참고 사진 열기": "Open reference photo",
  "제품 사이즈표 보기": "View size chart",
  "3D 파일의 실제 외곽을 계산하고 있어요…": "Measuring 3D bounds…",
  "모델 원본": "Original model",
  "제품 치수를 읽고 있어요…": "Reading dimensions…",
  "3D 모델과 재질을 불러오고 있어요…": "Loading model and materials…",
  "내 GLB 제품": "My GLB",
  "상품 정보를 읽을 수 없어요. 사진이나 규격을 입력해 주세요.": "No product data. Use photos or dimensions.",
  "제품": "Product",
  "다음 제품 보기": "Show more",
  "일치하는 제품이 없어요. 한샘몰 검색, 상품 링크 또는 직접 입력을 이용해 보세요.": "No results. Try Hanssem, paste a product URL or add an item manually.",
  "저장한 제품": "Saved items",
  "이케아 코리아": "IKEA Korea",
  "https 주소를 확인해 주세요.": "Check the HTTPS link.",
  "상품명을 먼저 입력하세요.": "Enter a product name first.",
  "한샘몰에서 검색 중…": "Searching Hanssem…",
  "한샘몰": "Hanssem",
  "한샘몰을 읽지 못했어요.": "Couldn’t reach Hanssem.",
  "24MB 이하의 GLB 파일만 열 수 있어요.": "Choose a GLB up to 24 MB.",
  "GLB를 열 수 없어요. 내장 텍스처를 확인해 주세요.": "Check that the GLB has embedded textures.",
  "사진을 불러올 수 없어요. 밝은 단색 배경의 제품 사진을 선택하세요.": "Use a product photo on a light, solid background.",
  "18MB 이하의 사진을 사용해 주세요.": "Use an image under 18 MB.",
  "저장하지 못했어요. 브라우저의 저장 공간과 권한을 확인해 주세요.": "Check browser storage and permissions.",
  "제품을 배치했어요. 끌어서 옮겨 보세요.": "Item placed. Drag it to move.",
  "현재 공간을 다시 확인해 주세요.": "Check the room again.",
  "이 브라우저의 내 제품에 저장했어요.": "Saved to My items in this browser.",
  "· 전용": "· Usable",
  "목록을 열지 못했어요.": "Unable to open catalog.",
  "장에서 추출한 바닥색과 창의 밝기, 수직 경계,": "photos informed the colors, lighting and edges.",
  "입력된 면적과 구조를 바탕으로 만든 추정 평면입니다. 주방, 욕실, 창, 벽과 출입구는 규칙에 따라 배치하므로 실제와 다를 수 있습니다. 매물 편집에서 폭과 구조를 보정하세요.": "The area and layout inform the estimate. Fittings, windows and openings may differ. Edit the width and layout to refine it.",
  "보는 중": "Current",
  "수정": "Edit",
  "룸": "rooms",
  "장 선택됨": "photos selected",
  "추정 모델에는 전용면적 12.5~250㎡가 필요합니다.": "Enter a usable area of 12.5–250 m².",
  "현재 모델은 폭 2.65~15m, 길이 4.7~19m 범위에서 조정할 수 있어요.": "Width must be 2.65–15 m and length 4.7–19 m.",
  "면적과 사진 속 경계를 분석하고 있어요…": "Analyzing area and photo edges…",
  "이 브라우저에 저장할 공간이 부족합니다. 첨부 사진을 줄여 보세요.": "Storage full. Try fewer photos.",
  "처리 중…": "Working…",
  "https로 시작하는 매물 상세 주소를 넣어 주세요.": "Enter a listing URL starting with https.",
  "네이버 부동산-": "Naver Real Estate ·",
  "공개 매물 정보와 사진을 읽고 있어요…": "Reading public listing details and photos…",
  "네이버 매물": "Naver listing",
  "확인 · 네이버에서 상세 정보가 자동으로 열리지 않아요. 기본 정보의 전용면적·방수·향 부분을 붙여 넣으면 값을 채워요.": "found. Paste the area, room count and orientation from Naver below.",
  "매물에 전용면적이 없습니다. 면적을 입력해 주세요.": "Enter the usable area to continue.",
  "원룸 구조 추정": "Estimated studio",
  "공개 자료를 읽지 못했습니다. 아래에 보이는 매물 설명이나 사진으로 계속하세요.": "Couldn’t load listing data. Paste the description or add photos below.",
  "도룡하우스디어반 B동 · 35B · 전용 35.75㎡ · 3D 투어 준비됨": "Doryong House D Urban B · 35B · 35.75 m² · Tour ready",
  "네이버 지도에서 매물": "Naver map listing",
  "을 찾았어요.": "found.",
  "JPEG, PNG 또는 WebP 사진을 사용해 주세요.": "Choose JPEG, PNG or WebP.",
  "내 공간": "My homes",
  "층": "Floor",
  "전용": "Usable",
  "· 매물 변경": "· Change home",
  "전용면적": "Usable area",
  "거실 방향": "Living room",
  "남서향": "Southwest",
  "장": "photos",
  "평면도 기반": "Floor plan",
  "사진 재구성": "Photo model",
  "오픈형 스튜디오": "Open studio",
  "큰 창과 커튼, 이동식 식탁, 일자 주방과 욕실이 있는 예시입니다. 폭과 높이는 추정값입니다.": "Example studio with a large window, curtains, pull-out table, galley kitchen and bathroom. Dimensions are approximate.",
  "중문이 있는 원룸": "Split studio",
  "중문, 행거, 세 창과 주방이 있는 예시입니다. 창밖은 기본 하늘색으로 표현했습니다.": "Sample home with a divider, clothes rack, three windows and a kitchen. The view uses a sky color.",
  "원룸": "Studio",
  "침실에서 본 거실": "Living from bedroom",
  "거실과 주방": "Living & kitchen",
  "거실 큰 창": "Living window",
  "침실 코너창": "Corner window",
  "정면 전망": "Front view",
  "옆창 전망": "Side view",
  "큰 창 전망": "Main view",
  "큰 창": "Main window",
  "복도": "Hall",
  "거실 벽면": "Living wall",
  "창문": "Window",
  "접이식 식탁": "Folding table",
  "주방과 현관": "Kitchen & entry",
  "싱크대": "Sink",
  "욕실 입구": "Bath entry",
  "세면대": "Basin",
  "샤워 공간": "Shower",
  "도룡하우스디어반 B동": "Doryong House D Urban B",
  "대전 유성구 도룡동": "Doryong, Daejeon",
  "35B · 분리형": "35B · Split",
  "중층": "Mid floor",
  "네이버 부동산": "Naver Real Estate",
  "네이버 35B형 평면도의 비율과 전용 35.75㎡를 기준으로 사선 창, 침실 중문, ㄷ자 주방, 욕실과 수납실을 재구성했습니다. 중개사가 예시라고 표시한 사진은 마감과 설비 참고용입니다. 벽 길이, 창의 각도·높이, 수납실과 설비 치수는 추정값입니다. 층은 4~6층 범위로만 공개돼 있습니다.": "The 35B floor plan and 35.75 m² floor area informed the angled window, sliding door, kitchen, bathroom and storage. Sample photos informed finishes. Wall lengths, window angles, heights and fittings are approximate. The listing gives a range of floors 4–6.",
  "싱글 침대": "Single bed",
  "슈퍼싱글": "Wide single",
  "퀸 침대": "Queen bed",
  "컴퓨터 책상": "PC desk",
  "원목 책상": "Wood desk",
  "사무 의자": "Office chair",
  "4단 서랍장": "4-drawer unit",
  "책장": "Bookcase",
  "2인 소파": "Loveseat",
  "낮은 테이블": "Coffee table",
  "플로어 램프": "Floor lamp",
  "화분": "Plant",
  "MICKE 미케 책상 - 화이트 105x50 cm": "MICKE desk · White",
  "MALM 말름 높은침대프레임 - 화이트스테인 참나무 무늬목/뢴세트 90x200 cm": "MALM bed frame · White oak",
  "ALEX 알렉스 서랍유닛 - 다크그레이 36x70 cm": "ALEX drawers · Dark gray",
  "3D 비교": "Compare 3D",
  "사진에 배치": "Place in photo",
  "가구 예시": "Demo items",
  "이전": "Previous",
  "다음": "Next",
  "내 가구 합성": "My furniture",
  "IKEA 예시": "IKEA demo",
  "말름 · 미케 · 알렉스": "MALM · MICKE · ALEX",
  "합성 미리보기": "Photo preview",
  "추정 시점": "Estimated view",
  "평": "pyeong",
  "상품 정보가 공개되어 있지 않아요.": "Product information unavailable.",
  "폭": "Width",
  "너비": "Width",
  "지름": "Diameter",
  "세로": "Depth",
  "길이": "Length",
  "최대 높이": "Max height",
  "침대 머리판 높이": "Headboard height",
  "높이 조절 제품은 최대 높이를 사용했어요.": "Uses the maximum adjustable height.",
  "매트리스 폭": "Mattress width",
  "매트리스 대신 프레임 외곽을 기준으로 했어요.": "Uses the full outer width of the frame.",
  "사이즈": "Size",
  "사진을 읽을 수 없습니다.": "Unable to read photo.",
  "제품 윤곽을 찾지 못했어요. 단색 배경의 사진을 선택해 주세요.": "No silhouette found. Use a plain background.",
  "두 사진의 윤곽이 겹치지 않아요. 사진을 확인해 주세요.": "The silhouettes do not overlap. Check both photos.",
  "24MB 이하의 GLB를 사용해 주세요.": "Use a GLB up to 24 MB.",
  "정상적인 GLB 2.0 파일이 필요해요.": "Use a valid GLB 2.0 file.",
  "텍스처를 파일 안에 포함한 GLB를 사용해 주세요.": "Embed textures in the GLB.",
  "모델이 너무 복잡해요. 파일을 가볍게 줄여 주세요.": "Model too complex. Reduce the file size.",
  "MALM 3단": "MALM drawers",
  "샤워실": "Shower",
  "붙박이장": "Closet",
  "수납실": "Storage",
  "아일랜드": "Island",
  "35B　·　전용 35.75㎡": "35B · 35.75 m²",
  "붙박이 수납장": "Closet",
  "현관 복도": "Entry hall",
  "설비": "Utility",
  "샤워": "Shower",
  "세탁": "Laundry",
  "사선 창": "Angled window",
  "미닫이 중문": "Sliding door",
  "네이버 공개 평면도 기준　·　거실 남서향　·　벽 길이와 설비 치수 추정": "Based on the 35B floor plan · Southwest · Dimensions estimated",
  "약 1m": "≈ 1 m",
  "매물의 실제 전망 사진 3장을 창에 맞췄습니다. 시간에 따른 밝기와 색은 추정이며 풍경은 촬영 당시 모습입니다.": "Three listing photos provide the view. Estimated brightness and color change with the time. The scenery reflects the original photos.",
  "서초동 현대": "Seocho Hyundai",
  "서초구 서초동": "Seocho, Seoul",
  "직방": "Zigbang",
  "사진 15장과 전용면적을 바탕으로 큰 창과 커튼, 이동식 식탁, 일자 주방, 거울장과 욕실을 배치했습니다. 창밖이 가려져 전망은 표현하지 않았습니다. 실내 폭, 높이와 사진에 없는 안쪽 공간은 추정값입니다.": "15 photos and the floor area informed the layout, window, curtains, pull-out table, kitchen and bathroom. The obscured view is omitted. Dimensions and unseen areas are estimated.",
  "에이치하임": "H Heim",
  "관악구 봉천동": "Bongcheon, Seoul",
  "사진 12장으로 중문, 행거, 세 창과 주방을 맞췄습니다. 현관과 욕실 입구, 벽 길이는 추정했습니다. 창밖은 매물의 실제 전망 사진입니다.": "12 listing photos informed the divider, wardrobe, windows and kitchen. Entry, bathroom entrance and wall lengths are estimates. The window uses listing photos.",
  "중문 열기": "Open divider",
  "욕실 문 열기": "Open bath door",
  "다음 실내 사진": "Next interior photo",
  "맞은편 건물 가림각": "Angle obstructed by buildings",
  "보조 식탁 밀어 넣기": "Tuck in the table",
  "시간대별로 창에 닿는 직사광 추정치": "Estimated direct sunlight by time",
  "안방 기준 창": "Main bedroom window",
  "원본과 시뮬레이션 경계": "Photo comparison slider",
  "이전 실내 사진": "Previous interior photo",
  "재구성 방식": "Model type",
  "제품 색상": "Product color",
  "제품 설명": "Product description",
  "제품 창 닫기": "Close product search",
  "제품명 또는 상품 주소": "Product or URL",
  "제품을 드래그해 회전": "Drag to rotate the product",
  "종류": "Type",
  "채광 날짜": "Date",
  "채광 창 닫기": "Close daylight controls",
  "추천 취소": "Cancel preview",
  "태양 위치를 계산할 지역": "Location for solar calculations",
  "규격 붙여넣기  예) W1200 × D600 × H740 mm": "Paste dimensions, e.g. W1200 × D600 × H740 mm",
  "제품 이름": "Product name",
  "제품명, 품번 또는 상품 주소": "Name, SKU or product URL",
  "서울": "Seoul",
  "인천": "Incheon",
  "수원": "Suwon",
  "대전": "Daejeon",
  "부산": "Busan",
  "광주": "Gwangju",
  "대구": "Daegu",
  "울산": "Ulsan",
  "제주": "Jeju",
  "춘천": "Chuncheon",
  "강릉": "Gangneung",
  "전주": "Jeonju",
  "청주": "Cheongju",
  "북향": "North",
  "북동향": "Northeast",
  "동향": "East",
  "남동향": "Southeast",
  "남향": "South",
  "서향": "West",
  "북서향": "Northwest",
  "공개 페이지를 읽을 수 없습니다. 사진이나 매물 설명으로 계속할 수 있어요.": "Couldn’t load that listing. Add photos or paste its description below.",
  "공개된 상품 정보를 읽지 못했어요. 상품 설명이나 사진으로 계속하세요.": "Couldn’t load product details. Use a photo or paste its description.",
  "지도나 단지 목록 대신 매물 상세 주소를 사용해 주세요.": "Select a listing on the map first, then copy its URL.",
  "프레임 외곽 치수 기준": "Outer frame dimensions",
  "적용 전에는 저장되지 않습니다": "Apply to save",
  "3D 재구성": "3D model"
}
const text = key => Object.hasOwn(strings,key) ? strings[key] : key
const key='housesim.lang'
function preferred(){
  if(typeof location==='undefined')return 'en'
  const requested=new URLSearchParams(location.search).get('lang')
  if(['en','ko'].includes(requested)){
    try{localStorage.setItem(key,requested)}catch{}
    return requested
  }
  try{if(localStorage.getItem(key)==='ko')return 'ko'}catch{}
  return 'en'
}
export const language=preferred()
export const planImage=language==='en'?'/tour/d/plan-en.svg':'/tour/d/plan.svg'
const hangul=/[가-힣]/
function phrase(s){
  if(Object.hasOwn(strings,s))return strings[s]
  if(!hangul.test(s))return s.replaceAll('㎡',' m²')
  let m
  if((m=s.match(/^(.*?)배치 가능 · 바닥 ([\d.]+)㎡ · 천장까지 약 ([\d.]+)cm$/))){
    const note=m[1].trim()
    return (note?phrase(note)+' ':'')+'Fits · Footprint '+m[2]+' m² · Headroom ≈ '+m[3]+' cm'
  }
  if((m=s.match(/^매물상 (.+?) 기준 ([가-힣]+향)(.*)$/)))return (m[1]==='거실'?'Living room':text(m[1]))+' faces '+text(m[2]).toLowerCase()+(m[3]?' '+phrase(m[3]):'')
  if((m=s.match(/^태양 고도 (.+?)° · 방위각 (.+?)° \((.+?)\)$/)))return 'Elevation '+m[1]+'° · Azimuth '+m[2]+'° ('+text(m[3])+')'
  if((m=s.match(/^(.+?)으로 햇빛이 들어와요$/)))return 'Direct light through the '+text(m[1]).toLowerCase()
  if((m=s.match(/^추천 배치 (\d+)가지$/)))return m[1]==='1'?'1 layout':m[1]+' layouts'
  if((m=s.match(/^가구 (\d+)개\s*·\s*위치 고정 (\d+)개$/)))return m[1]+' items · '+m[2]+' locked'
  if((m=s.match(/^책상 중앙에서 창까지 약 ([\d.]+)m예요\.$/)))return 'Desk to window ≈ '+m[1]+' m'
  if((m=s.match(/^네이버 매물 (\d+) 확인/)))return 'Naver listing '+m[1]+' found. Paste area, room count and orientation below.'
  if((m=s.match(/^네이버 지도에서 매물 (\d+)을 찾았어요/)))return 'Found Naver listing '+m[1]+'.'
  if((m=s.match(/^사진 (\d+)장에서 추출/)))return 'Based on '+m[1]+' photos and the supplied floor area. The layout and finishes are estimates.'
  if((m=s.match(/^사진 (\d+)장 선택됨/)))return m[1]+' selected'
  if((m=s.match(/^(.+?) (이동|둘러보기)$/)))return 'View '+text(m[1])
  if((m=s.match(/^(\d+)번 (매물 )?사진(.*)$/)))return 'Photo '+m[1]+' '+text(m[3].trim())
  if((m=s.match(/^(\d+)층$/)))return 'Floor '+m[1]
  if((m=s.match(/^(\d+)장$/)))return m[1]
  if((m=s.match(/^침실(\d+)$/)))return 'Bedroom '+m[1]
  if((m=s.match(/^(.+?) (\d+)개$/)))return text(m[1])+' · '+m[2]
  if((m=s.match(/^(\d+)개$/)))return m[1]
  if((m=s.match(/^(.+?)\s*\/\s*현재 (.+)$/)))return phrase(m[1].trim())+' / Now '+m[2]
  if((m=s.match(/^(.+?) (추가|선택)$/)))return text(m[2])+' '+text(m[1])
  if((m=s.match(/^([가-힣]+)\s+([\d.]+)cm$/)))return text(m[1])+' '+m[2]+' cm'
  if((m=s.match(/^([가-힣]+)\s*([\d.]+)\s*㎡$/)))return text(m[1])+' '+m[2]+' m²'
  if(s.includes('·'))return s.split('·').map(v=>phrase(v.trim())).join(' · ')
  return s.replace(/(일출|일몰|눈높이|가로|깊이|높이|현재|전용|예상 천장 높이|약|네이버 매물|침실|한샘몰|사진|사용 가능|실내 투어)(?=\s|\d)/g,text)
    .replaceAll('㎡',' m²').replaceAll('% 닫음','% closed').replaceAll('cm 돌출',' cm extended')
    .replaceAll('천장까지 약','Headroom ≈').replaceAll('사선 창에 적용','Angled window')
    .replaceAll('기준 창 추정','Estimated window').replaceAll('위치 확인 필요','Verify location')
    .replaceAll('cm를 고려하면 높이가 맞지 않아요.',' cm · Too tall')
}
export function localize(value){
  if(language==='ko'||typeof value!=='string'||!/[가-힣㎡]/.test(value))return value
  return value.replace(/^(\s*)([\s\S]*?)(\s*)$/,(_,a,s,b)=>a+phrase(s)+b)
}
export function productTitle(p){
  if(language==='ko'||!p?.name||!hangul.test(p.name))return p?.name||''
  if(Object.hasOwn(strings,p.name))return text(p.name)
  if(p.brand!=='IKEA'||!p.url)return p.name
  const slug=p.url.split('?')[0].split('/').filter(Boolean).pop()||''
  if(!/^[a-z0-9-]+-s?\d{8}$/i.test(slug))return p.name
  const [series,...details]=slug.replace(/-s?\d{8}$/i,'').split('-')
  return series.toUpperCase()+' '+details.join(' ')
}
const attributes=['alt','title','aria-label','placeholder']
// The HTML shell is already English, including the first loading frame.
const originalLabels=new Map(Object.entries(strings).map(([ko,en])=>[en,ko]))
function restoreLabel(value){
  const v=value.trim()
  return originalLabels.has(v)?value.replace(v,originalLabels.get(v)):value
}
function restoreShell(el){
  if(el.nodeType===3){el.data=restoreLabel(el.data);return}
  if(el.nodeType!==1||el.hasAttribute('data-language'))return
  for(const a of attributes)if(el.hasAttribute(a))el.setAttribute(a,restoreLabel(el.getAttribute(a)))
  for(const child of el.childNodes)restoreShell(child)
}
function translateNode(el){
  if(el.nodeType===3){
    if(!el.parentElement||el.parentElement.closest('textarea,script,style,[contenteditable=true],[data-language]'))return
    const val=localize(el.data)
    if(val!==el.data)el.data=val
    return
  }
  if(el.nodeType!==1||el.matches('script,style,[data-language]'))return
  if(el.tagName==='OPTION'&&!el.hasAttribute('value'))el.value=el.textContent
  for(const attr of attributes){
    const val=el.getAttribute(attr),translated=localize(val)
    if(val!==translated)el.setAttribute(attr,translated)
  }
  for(const child of el.childNodes)translateNode(child)
}
export function installLanguage(){
  document.documentElement.lang=language
  const toggle=document.getElementById('language')
  toggle.textContent=language==='en'?'한국어':'English'
  toggle.onclick=()=>{
    const url=new URL(location.href)
    url.searchParams.set('lang',language==='en'?'ko':'en')
    location.replace(url)
  }
  toggle.lang=language==='en'?'ko':'en'
  if(language==='ko'){
    restoreShell(document.getElementById('app'))
    document.title=restoreLabel(document.title)
    return
  }
  const observer=new MutationObserver(records=>{
    for(const m of records){
      if(m.type==='childList'){
        for(const node of m.addedNodes){
          if(m.target===document.body){
            if(!['shop','wipe'].includes(node.id))continue
            observer.observe(node,watch)
          }
          translateNode(node)
        }
      }
      else if(m.type==='attributes'){
        const val=m.target.getAttribute(m.attributeName),t=localize(val)
        if(t!==val)m.target.setAttribute(m.attributeName,t)
      }else translateNode(m.target)
    }
  })
  const watch={subtree:true,childList:true,characterData:true,attributeFilter:attributes}
  for(const root of [document.getElementById('app'),document.querySelector('title')]){
    translateNode(root)
    observer.observe(root,watch)
  }
  // Product dialogs are mounted as body siblings to keep native focus management.
  observer.observe(document.body,{childList:true})
}
