// Each row has a prompt, correct choice, three distractors and a teaching note.
// Keep row positions stable because saved attempts refer to these IDs.
const topics = [
  "HTML5",
  "CSS3",
  "JavaScript",
  "Internet & Web",
  "Git & GitHub",
  "Computer Basics",
];
const bank = [];
function add(topic, rows) {
  rows
    .trim()
    .split("\n")
    .forEach((row, index) => {
      const [text, correct, b, c, d, explanation] = row.split("|");
      bank.push({
        id: topic * 100 + index,
        category: topics[topic],
        difficulty: index < 5 ? "Easy" : index < 8 ? "Medium" : "Hard",
        text,
        options: [correct, b, c, d],
        correct,
        explanation,
      });
    });
}
add(
  0,
  `
Which element creates a hyperlink with href?|<a>|<p>|<link>|<url>|An anchor with href creates a clickable destination in page content.
Which attribute supplies an image text alternative?|alt|src|title|href|Assistive technology can read alt when the image cannot be seen.
Which element represents dominant page content?|<main>|<aside>|<footer>|<nav>|Main identifies the primary content landmark.
Which element starts an ordered list?|<ol>|<ul>|<li>|<dl>|Ordered lists express a meaningful sequence.
Which element marks the highest heading level?|<h1>|<head>|<header>|<h6>|Heading ranks run from h1 through h6.
What does a label's for attribute match?|Control id|Control name|Form action|Button text|Matching the id explicitly associates the label with its control.
Which button type avoids submitting a form by default and performs no reset?|button|submit|reset|send|Use type="button" for scripted actions inside forms.
Which element groups related form controls?|<fieldset>|<legend>|<caption>|<output>|A fieldset groups controls and a legend names the group.
When does a deferred external classic script normally run?|After parsing before DOMContentLoaded|Before parsing begins|After window load|Only on click|Deferred scripts wait for parsing and delay DOMContentLoaded until executed.
Which attribute on a form control can associate it with a distant form by ID?|form|action|for|owner|The form attribute overrides the usual ancestor association.
`,
);
add(
  1,
  `
Which property sets text color?|color|font-color|background|text-style|Color sets the foreground used for text.
Which selector targets class note?|.note|#note|note|:note|A period introduces a class selector.
Which property creates space inside a border?|padding|margin|gap|outline|Padding separates content from the border.
Which display value creates a block flex container?|flex|block|contents|inline|Flex lays out children along a main axis.
Which unit refers to viewport width?|vw|vh|em|pt|One vw is one percent of the large viewport width.
Which property aligns flex items along the main axis by distributing space?|justify-content|align-items|align-self|vertical-align|Justification distributes available main-axis space.
What is included in a border-box width?|Content, padding and borders|Margins too|Only content|Only padding|Border-box sizing includes padding and border within the specified width.
Which rule queries screen width?|@media|@keyframes|@import|@font-face|Media queries apply styles when conditions match.
Which pseudo-class always has zero specificity including its arguments?|:where()|:is()|:has()|:not()|Use :where to group selectors without raising specificity.
Which property value creates a stacking context on a normal block?|opacity: 0.8|opacity: 1|display: block|position: static|Opacity below one composites the block as a unit.
`,
);
add(
  2,
  `
Which keyword declares a block-scoped reassignable variable?|let|const|var|def|Let limits the binding to its enclosing block.
Which operator tests strict equality?|===|==|=|!=|Strict equality avoids type coercion.
What is the first array index?|0|1|-1|2|Array indexing starts at zero.
Which method appends an item to an array?|push|pop|shift|slice|Push adds to the end and returns the new length.
Which value is a Boolean literal?|false|"true"|0|null|Only true and false are Boolean literals.
Which array method creates a new array of transformed elements?|map|forEach|find|some|Map collects the callback return values.
What does JSON.parse do?|Reads JSON text into a value|Writes JSON text|Fetches a URL|Sorts keys|Parsing converts valid JSON text to the corresponding JavaScript value.
Which method registers a DOM event handler?|addEventListener|querySelector|dispatchEvent|createElement|The listener runs when the specified event reaches its target or listener node.
What does an async function return when it returns 3 normally?|A promise fulfilled with 3|3 directly|undefined|null|An async function wraps a plain return value in a promise.
What runs first after the current synchronous task when both are scheduled now?|Resolved promise then callback|Zero-delay timeout callback|One-second interval callback|Next click handler|Promise reactions use the microtask queue drained before the next task.
`,
);
add(
  3,
  `
Which service resolves domain names to IP addresses?|DNS|FTP|SMTP|HTML|DNS address records associate names with IP addresses.
Which program renders web pages for users?|Browser|Compiler|Linker|File compressor|A browser interprets web documents and styles.
Which protocol defines web request and response semantics?|HTTP|DNS|SMTP|ARP|HTTP defines methods and response status codes.
What does URL stand for?|Uniform Resource Locator|Universal Routing List|User Request Link|Unique Record Label|A URL describes how to locate a resource.
Which status means Not Found?|404|200|301|500|404 indicates the requested resource could not be found or disclosed.
Which URL part starts with a question mark?|Query|Fragment|Host|Scheme|A query can carry parameters after the path.
Which HTTP method primarily retrieves a representation?|GET|DELETE|PATCH|CONNECT|GET requests the current representation of a resource.
Which technology provides transport encryption for HTTPS?|TLS|CSS|JSON|DHCP|HTTPS protects HTTP traffic using TLS.
Which status tells a cache its stored representation remains usable after validation?|304|201|401|502|304 Not Modified avoids retransmitting the full representation.
Which fields define an ordinary HTTPS origin?|Scheme, host and port|Path and query|Host alone|IP and fragment|Changing the scheme, host or effective port changes the origin.
`,
);
add(
  4,
  `
Which tool provides distributed version control?|Git|CSS|Chrome|SQL|Git records snapshots in local repositories.
Which command initializes a Git repository?|git init|git start|git open|git new|Init creates repository metadata.
Which command shows working tree status?|git status|git log|git push|git tag|Status summarizes staged and unstaged changes.
Which service hosts Git repositories online?|GitHub|HTML|Bash|JSON|GitHub adds collaboration tools around hosted repositories.
Which command lists local branches by default?|git branch|git add|git fetch|git show|Branch without arguments lists local branches.
What does git add file do?|Stages the file's current content|Publishes the file|Deletes the file|Creates a branch|Later edits need staging again to enter the same snapshot.
Which GitHub feature proposes merging changes?|Pull request|Star|Watch|Release|Pull requests let collaborators review differences before merging.
Which command downloads remote updates without integrating them into the current branch?|git fetch|git pull|git merge|git commit|Fetch updates remote-tracking references under the usual configuration.
Which command compares the index to HEAD in a repository with commits?|git diff --cached|git diff|git status -s|git branch -v|Cached diff shows the staged patch for the next commit.
Which command records a new commit that reverses an earlier ordinary commit by default?|git revert|git reset|git clean|git stash|Revert applies an inverse change while retaining shared history.
`,
);
add(
  5,
  `
Which component executes general program instructions?|CPU|Monitor|Keyboard|Printer|The processor fetches and executes instructions.
Which memory normally loses contents without power?|DRAM|SSD|Flash drive|DVD|Dynamic RAM needs power and periodic refresh.
How many bits make up a standard modern byte?|8|2|4|16|Eight binary digits encode 256 possible byte values.
Which device is primarily used for input?|Keyboard|Speaker|Projector|Printer|Key presses send data to the computer.
Which software manages hardware resources?|Operating system|Spreadsheet|Web page|Image file|The operating system manages memory and processor time.
What is binary 101 in decimal?|5|3|6|7|Its set bits contribute four and one.
Which storage device has no spinning disk?|SSD|Traditional HDD|DVD drive|Floppy drive|Solid-state drives typically store data in flash memory.
What does a CPU cache help reduce?|Average memory access time|File name length|Monitor size|Keyboard latency exclusively|Caches keep frequently used data near the processor.
How many distinct values fit in ten bits?|1024|1000|512|10|Each bit doubles the possibilities, giving two to the tenth.
What is the largest signed 8-bit two's complement integer?|127|255|128|256|The sign bit has negative weight and the remaining seven bits sum to 127.
`,
);
