# Book Nomination, Award, & Chart Sources (60+ Venues)

Reference catalog of book award, nomination, bookseller, library, indie, and chart venues to check when refreshing Books in Ranked.

## Critical Conventions

1. **Prior-Year Lookback Rule**: Spring prizes (Pulitzer, Hugo, Nebula, Locus, Edgar, Bram Stoker, Shirley Jackson, NBCC, Women's Prize, Audie, British Book Awards, Lukas, LA Times, Edgar, Barry, Agatha) honor books published in **`YYYY - 1`**, and translated/international prizes (International Booker, Dublin Literary Award, Arthur C. Clarke) can reach back **`YYYY - 2`**. Always cross-reference new awards against **already-listed `YYYY-1` and `YYYY-2` books** in `data/books.json`, not just new `YYYY` releases.
2. **Non-Winner Badge Rule**: Suffix EVERY non-winning shortlist, finalist, and nomination with **`(nominee)`** (never `(finalist)` or `(shortlist)`). `ranking.js` / `index.html` treats anything without `nominee|nomination` as a gold winner badge. Use the **ceremony year** for awards.

---

## 1. Reader-Voted & Community Awards

| Venue | Categories / Scope | Typical Timing | Badge Format (`aw`) | URL / Scrape Source |
|---|---|---|---|---|
| **Goodreads Choice Awards** | 15 categories (Fiction, Historical Fiction, Mystery & Thriller, Romance, Romantasy, Fantasy, Sci-Fi, Horror, Debut, Audiobook, YA Fantasy & Sci-Fi, YA Fiction, Nonfiction, Memoir, History & Bio) | Nov (nominees) / Dec (winners) | `Goodreads Choice: <Category> <YYYY>` / `(nominee)` | `https://www.goodreads.com/choiceawards/best-books-<YYYY>` |
| **Goodreads Popular Releases** | Monthly most-rated new releases (for Current window discovery) | Monthly | — | `https://www.goodreads.com/book/popular_by_date/<YYYY>/<M>` |
| **Book of the Month (BOTM) "Lolly"** | Member-voted Book of the Year & finalists | Feb (for prior year) | `Book of the Month: Book of the Year <YYYY>` / `(nominee)` | `https://www.bookofthemonth.com/lolly` |
| **Dragon Awards** | Fan-voted Sci-Fi, Fantasy, Horror, YA/MG, Alternate History | Sep (Dragon Con) | `Dragon Award: <Category> <YYYY>` | `https://www.dragoncon.org/awards/` |
| **The StoryGraph** | Community reading trends & year-end top challenges | Year-round / Dec | — | `https://app.thestorygraph.com/` |

---

## 2. Literary Fiction, Debut, & International Prizes

| Venue | Categories / Scope | Typical Timing | Badge Format (`aw`) | URL |
|---|---|---|---|---|
| **Pulitzer Prize** | Fiction, General Nonfiction, History, Biography, Memoir or Autobiography | May | `Pulitzer Prize for <Category> <YYYY>` / `(nominee)` | `https://www.pulitzer.org/prize-winners-by-year` |
| **Booker Prize** | English-language fiction (winner + 6-book shortlist) | Sep (shortlist) / Nov (winner) | `Booker Prize <YYYY>` / `(nominee)` | `https://thebookerprizes.com/the-booker-library` |
| **International Booker Prize** | Translated fiction into English (winner + shortlist) | Apr / May | `International Booker Prize <YYYY>` / `(nominee)` | `https://thebookerprizes.com/the-booker-library/features/international-booker-prize` |
| **National Book Awards** | Fiction, Nonfiction, Translated Literature, Young People's Literature | Oct (finalists) / Nov (winners) | `National Book Award: <Category> <YYYY>` / `(nominee)` | `https://www.nationalbook.org/awards-prizes/national-book-awards/` |
| **Women's Prize for Fiction & Non-Fiction** | Fiction & Non-Fiction by women (winners + 6-book shortlists) | Apr (shortlists) / Jun (winners) | `Women's Prize for Fiction <YYYY>` / `Women's Prize for Non-Fiction <YYYY>` / `(nominee)` | `https://womensprize.com/` |
| **National Book Critics Circle (NBCC) Awards** | Fiction, Nonfiction, Autobiography, Biography, Criticism | Jan (finalists) / Mar (winners) | `National Book Critics Circle Award: <Category> <YYYY>` / `(nominee)` | `https://www.bookcritics.org/awards/` |
| **Kirkus Prize** | Fiction, Nonfiction, Young Readers' Literature | Sep (finalists) / Oct (winners) | `Kirkus Prize: <Category> <YYYY>` / `(nominee)` | `https://www.kirkusreviews.com/prize/` |
| **Los Angeles Times Book Prizes** | Fiction, First Fiction, Mystery/Thriller, History, Biography, Science & Tech, Current Interest | Apr | `LA Times Book Prize: <Category> <YYYY>` | `https://www.latimes.com/book-prizes` |
| **Center for Fiction First Novel Prize** | Premier US debut novel prize | Dec | `Center for Fiction First Novel Prize <YYYY>` / `(nominee)` | `https://centerforfiction.org/first-novel-prize/` |
| **Andrew Carnegie Medals for Excellence** | ALA Fiction & Nonfiction (check status if paused) | Jan | `Carnegie Medal for Fiction <YYYY>` / `Carnegie Medal for Nonfiction <YYYY>` | `https://www.ala.org/awardsgrants/carnegie` |
| **PEN America / PEN/Faulkner Awards** | PEN/Faulkner Fiction, PEN/Jean Stein, PEN/E.O. Wilson Science Writing, PEN/Weld Biography | Mar–Apr | `PEN/Faulkner Award <YYYY>` / `PEN/E.O. Wilson Award <YYYY>` | `https://pen.org/literary-awards/` |
| **Aspen Words Literary Prize** | Fiction illuminating vital contemporary social issues | Apr | `Aspen Words Literary Prize <YYYY>` | `https://www.aspenwords.org/programs/literary-prize/` |
| **Dayton Literary Peace Prize** | Fiction & Nonfiction advancing peace and social understanding | Sep–Oct | `Dayton Literary Peace Prize: <Category> <YYYY>` | `https://www.daytonliterarypeaceprize.org/` |
| **The Story Prize** | Short story collections | Mar | `The Story Prize <YYYY>` | `https://www.thestoryprize.org/` |
| **Dublin Literary Award** | International fiction nominated by public libraries worldwide | May | `Dublin Literary Award <YYYY>` / `(nominee)` | `https://dublinliteraryaward.ie/` |
| **Giller Prize** | Canadian fiction (winner + shortlist) | Nov | `Giller Prize <YYYY>` / `(nominee)` | `https://gillerprize.ca/` |
| **Miles Franklin Literary Award** | Australian literary fiction | Jul | `Miles Franklin Award <YYYY>` | `https://www.perpetual.com.au/milesfranklin` |
| **Stella Prize** | Australian fiction & nonfiction by women/non-binary writers | Apr | `Stella Prize <YYYY>` | `https://stella.org.au/` |
| **Nobel Prize in Literature** | Lifetime body of work | Oct | `Nobel Prize in Literature <YYYY>` | `https://www.nobelprize.org/prizes/literature/` |

---

## 3. Speculative, LitRPG, Horror, & Indie SFF

| Venue | Categories / Scope | Typical Timing | Badge Format (`aw`) | URL |
|---|---|---|---|---|
| **Hugo Awards** | Best Novel, Best Novella, Best Series | Spring (finalists) / Aug (winners) | `Hugo Award <YYYY>` / `Hugo Award for Best Novella <YYYY>` / `(nominee)` | `https://www.thehugoawards.org/` |
| **Nebula Awards** | Best Novel, Best Novella | Spring (finalists) / May–Jun (winners) | `Nebula Award <YYYY>` / `(nominee)` | `https://nebulas.sfwa.org/` |
| **Locus Awards** | Sci-Fi Novel, Fantasy Novel, Horror Novel, First Novel, Young Adult | May–Jun | `Locus Award: <Category> <YYYY>` / `(nominee)` | `https://locusmag.com/` |
| **World Fantasy Awards** | Best Novel, Long Fiction (Novella) | Oct–Nov | `World Fantasy Award <YYYY>` / `(nominee)` | `https://www.worldfantasy.org/` |
| **Ursula K. Le Guin Prize for Fiction** | Imaginative fiction reflecting Le Guin's ideals | Oct | `Ursula K. Le Guin Prize <YYYY>` | `https://www.ursulakleguin.com/prize` |
| **Ignyte Awards** | Inclusivity & excellence in speculative fiction | Sep–Oct | `Ignyte Award <YYYY>` | `https://ignyteawards.fiyahlitmag.com/` |
| **Arthur C. Clarke Award** | UK Science Fiction Novel | Summer | `Arthur C. Clarke Award <YYYY>` / `(nominee)` | `https://www.clarkeaward.com/` |
| **BSFA Awards** | British Science Fiction Association Best Novel | Apr (Eastercon) | `BSFA Award <YYYY>` | `https://bsfa.co.uk/` |
| **Philip K. Dick Award** | Distinguished paperback original SF | Mar–Apr | `Philip K. Dick Award <YYYY>` | `https://www.philipkdickaward.org/` |
| **Prometheus Award** | Libertarian & dystopian science fiction | Summer | `Prometheus Award <YYYY>` | `https://www.lfs.org/awards.shtml` |
| **Mythopoeic Fantasy Award** | Adult & Children's mythopoeic fantasy | Aug | `Mythopoeic Fantasy Award <YYYY>` | `https://www.mythsoc.org/awards.htm` |
| **British Fantasy Awards** | Fantasy (Robert Holdstock) & Horror (August Derleth) | Autumn | `British Fantasy Award: <Category> <YYYY>` | `https://www.britishfantasysociety.org/` |
| **Bram Stoker Awards** | Superior Achievement in a Novel (Horror Writers Association) | Jun | `Bram Stoker Award <YYYY>` / `(nominee)` | `https://www.thebramstokerawards.com/` |
| **Shirley Jackson Awards** | Psychological suspense, horror, and the dark fantastic | Jul | `Shirley Jackson Award <YYYY>` | `https://www.shirleyjacksonawards.org/` |
| **SPFBO** | Self-Published Fantasy Blog-Off (annual champion + 10 finalists) | Dec–Apr | `SPFBO Winner <YYYY>` / `(nominee)` | `https://marklawrence.buzz/` |
| **SPSFC** | Self-Published Sci-Fi Competition | Jun–Aug | `SPSFC Winner <YYYY>` | `https://www.reddit.com/r/SPSFC/` |
| **Royal Road** | `Best Rated` & `Rising Stars` (key discovery for LitRPG / progression fantasy) | Continuous | — (discovery source) | `https://www.royalroad.com/fictions/best-rated` |
| **r/Fantasy & r/ProgressionFantasy** | Top Novels Poll, Stabby Awards, community tier lists | Annual / Biennial | — (discovery source) | `https://www.reddit.com/r/Fantasy/` |

---

## 4. Crime, Mystery, Thriller, & Romance

| Venue | Categories / Scope | Typical Timing | Badge Format (`aw`) | URL |
|---|---|---|---|---|
| **Edgar Allan Poe Awards** | Mystery Writers of America (Best Novel, First Novel, Fact Crime) | Apr | `Edgar Award <YYYY>` / `Edgar Award: Fact Crime <YYYY>` / `(nominee)` | `https://edgarawards.com/` |
| **CWA Dagger Awards** | Crime Writers' Association Gold Dagger, Historical, Ian Fleming Steel Dagger | Jul | `CWA Gold Dagger <YYYY>` / `(nominee)` | `https://thecwa.co.uk/` |
| **ITW Thriller Awards** | Standalone Thriller, Series, First Novel, Audiobook | Summer | `ITW Thriller Award: <Category> <YYYY>` | `https://thrillerwriters.org/` |
| **Anthony Awards** | Bouchercon mystery fan awards (Hardcover, First Novel, Nonfiction) | Autumn | `Anthony Award <YYYY>` | `https://www.bouchercon.com/` |
| **Macavity Awards** | Mystery Readers International (Novel, First, Historical, Nonfiction) | Autumn | `Macavity Award <YYYY>` | `https://mysteryreaders.org/` |
| **Barry Awards** | *Deadly Pleasures* Best Mystery/Crime, First Novel, Thriller | Autumn | `Barry Award <YYYY>` | `https://www.deadlypleasures.com/` |
| **Agatha Awards** | Traditional & cozy mystery (Malice Domestic) | Apr–May | `Agatha Award <YYYY>` | `https://www.malicedomestic.org/` |
| **Shamus Awards** | Private Eye Writers of America (Hardcover & Paperback PI) | Autumn | `Shamus Award <YYYY>` | `https://www.privateeyewriters.com/` |
| **Lefty Awards** | Left Coast Crime (Humorous, Historical, Best Mystery) | Mar–Apr | `Lefty Award <YYYY>` | `https://www.leftcoastcrime.org/` |
| **Romance.io** | Reader-rated top romance & romantasy charts / annual awards | Continuous / Dec | — (discovery source) | `https://www.romance.io/` |
| **RWA Vivian Awards** | Romance Writers of America (Contemporary, Historical, Paranormal, Suspense) | Jul | `RWA Vivian Award <YYYY>` | `https://www.rwa.org/` |
| **All About Romance (AAR)** | Annual reader polls across romance subgenres | Feb | — (discovery source) | `https://allaboutromance.com/` |

---

## 5. Nonfiction, History, Business, Science, & Journalism

| Venue | Categories / Scope | Typical Timing | Badge Format (`aw`) | URL |
|---|---|---|---|---|
| **Baillie Gifford Prize** | Non-Fiction (winner + 6-book shortlist) | Oct (shortlist) / Nov (winner) | `Baillie Gifford Prize <YYYY>` / `(nominee)` | `https://thebailliegiffordprize.co.uk/` |
| **J. Anthony Lukas Book Prize** | Narrative nonfiction & Columbia/Nieman journalism | Mar–Apr | `J. Anthony Lukas Book Prize <YYYY>` | `https://journalism.columbia.edu/lukas-prizes` |
| **FT Business Book of the Year** | Business & Economics (winner + 6-book shortlist) | Sep (shortlist) / Dec (winner) | `FT Business Book of the Year <YYYY>` / `(nominee)` | `https://ig.ft.com/business-book-of-the-year/` |
| **Porchlight Business Book Awards** | Leadership, Personal Development, Finance, Marketing, Innovation | Jan | `Porchlight Business Book Award <YYYY>` | `https://www.porchlightbooks.com/business-book-awards` |
| **Next Big Idea Club** | Curated psychology, behavioral science, & self-help selections | Quarterly / Dec | — (discovery source) | `https://nextbigideaclub.com/` |
| **Royal Society Science Book Prize** | Popular Science (winner + 6-book shortlist) | Autumn | `Royal Society Science Book Prize <YYYY>` / `(nominee)` | `https://royalsociety.org/medals-and-prizes/science-book-prize/` |
| **Cundill History Prize** | Historical scholarship with broad readership | Autumn | `Cundill History Prize <YYYY>` / `(nominee)` | `https://www.cundillprize.com/` |
| **Bancroft Prize** | American History & Diplomacy (Columbia University) | Mar | `Bancroft Prize <YYYY>` | `https://library.columbia.edu/about/awards/bancroft.html` |
| **Wolfson History Prize** | UK Historical writing | Summer | `Wolfson History Prize <YYYY>` | `https://www.wolfsonhistoryprize.org.uk/` |
| **Helen Bernstein Book Award** | NYPL excellence in investigative journalism | May | `Helen Bernstein Book Award <YYYY>` | `https://www.nypl.org/help/about-nypl/awards/bernstein` |
| **Orwell Prize** | Political Writing & Political Fiction | Jun | `Orwell Prize <YYYY>` | `https://www.orwellfoundation.com/the-orwell-prizes/` |
| **National Outdoor Book Awards** | Outdoor, nature, & adventure nonfiction | Nov | `National Outdoor Book Award <YYYY>` | `https://www.noba-web.org/` |

---

## 6. Youth & Audiobook Awards

| Venue | Categories / Scope | Typical Timing | Badge Format (`aw`) | URL |
|---|---|---|---|---|
| **John Newbery Medal** | Distinguished children's / middle-grade literature | Jan (ALA Youth Media) | `Newbery Medal <YYYY>` | `https://www.ala.org/alsc/awardsgrants/bookmedia/newbery` |
| **Michael L. Printz Award** | Excellence in Young Adult literature | Jan (ALA Youth Media) | `Printz Award <YYYY>` | `https://www.ala.org/yalsa/printz-award` |
| **Audie Awards** | Audiobook of the Year, Fiction, Fantasy, Sci-Fi, Mystery, Thriller, Romance, Memoir | Mar | `Audie Award: <Category> <YYYY>` | `https://www.audiopub.org/audie-awards` |
| **AudioFile Earphones & Best Audiobooks** | Standout narration across fiction, history, memoir, & SFF | Year-round / Dec | — (discovery source) | `https://www.audiofilemagazine.com/` |
| **Grammy Awards (Audio Book)** | Best Audio Book, Narration & Storytelling Recording | Feb | `Grammy, Best Spoken Word Album <YYYY>` | `https://www.grammy.com/` |

---

## 7. Booksellers, Libraries, Editorial Lists, & Charts

| Venue | Categories / Scope | Typical Timing | Badge Format (`aw`) / Field | URL |
|---|---|---|---|---|
| **Amazon Charts** | Weekly Top 20 `Most Read` & `Most Sold` (Fiction & Nonfiction) | Weekly | Sets `cw` (weeks on chart) | `https://www.amazon.com/charts` |
| **Amazon Best Books of the Year** | Editors' Top 20 Best Books | Nov | `Amazon Best Book of <YYYY>` | `https://www.amazon.com/b?node=17276804011` |
| **Barnes & Noble Book of the Year** | Overall Winner + Finalists | Oct (finalists) / Nov (winner) | `Barnes & Noble Book of the Year <YYYY>` / `(nominee)` | `https://www.barnesandnoble.com/` |
| **Waterstones Book of the Year** | Overall, Fiction, Children's | Nov | `Waterstones Book of the Year <YYYY>` | `https://www.waterstones.com/category/cultural-highlights/book-of-the-year` |
| **Indies Choice Book Awards** | Independent booksellers (Adult Fiction, Nonfiction, Debut, YA) | Apr–May | `Indies Choice: <Category> <YYYY>` | `https://www.bookweb.org/` |
| **Indie Next Lists & Bookshop.org** | Monthly indie bookseller picks & bestsellers | Monthly | — (discovery source) | `https://bookshop.org/lists` |
| **Libby Book Awards** | North American public libraries (Reader's Choice, Fiction, Nonfiction) | Mar | `Libby Book Award: <Category> <YYYY>` | `https://www.libbylife.com/` |
| **British Book Awards (The Nibbies)** | Overall Book of the Year, Fiction, Crime & Thriller, Nonfiction, Audiobook | May | `British Book Awards: <Category> <YYYY>` | `https://www.thebookseller.com/awards/the-british-book-awards` |
| **Audible Best of the Year & Best Sellers** | Editors' picks + listener bestseller charts | Continuous / Nov–Dec | — (discovery source) | `https://www.audible.com/` |
| **New York Times 100 Notable & 10 Best** | Broad literary consensus (100 Notable + Top 10) & Best Sellers | Weekly / Nov–Dec | — (discovery source) | `https://www.nytimes.com/books/` |
| **NPR Books We Love** | Filterable multi-genre editorial consensus guide | Nov–Dec | — (discovery source) | `https://apps.npr.org/best-books/` |
