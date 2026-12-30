// Builds the publication list from data/pub.json (Zotero / Better BibTeX export).
const MY_NAME = 'S. Das';

fetch('data/pub.json')
    .then(response => response.json())
    .then(jsonData => buildTable(jsonData.items))
    .catch(() => {
        document.getElementById('myTable').innerHTML =
            '<tr><td colspan="2">Could not load the publication list. Please see ' +
            '<a href="https://scholar.google.com/citations?user=PvcLNcIAAAAJ&hl=en">Google Scholar</a>.</td></tr>';
    });

function toggleAbstract(button) {
    const abstractDiv = document.getElementById(button.getAttribute('aria-controls'));
    const open = abstractDiv.hidden;
    abstractDiv.hidden = !open;
    button.setAttribute('aria-expanded', open);
}

// "Vito W." -> "V. W."
function initials(firstName) {
    return firstName.split(/[\s.]+/).filter(Boolean).map(part => part[0] + '.').join(' ');
}

function formatAuthors(creators) {
    const names = creators
        .filter(c => c.creatorType === 'author')
        .map(c => {
            const name = initials(c.firstName) + ' ' + c.lastName;
            // keep initials and surname on one line
            const shown = name.replace(/ /g, '&nbsp;');
            return name === MY_NAME ? `<strong>${shown}</strong>` : shown;
        });
    if (names.length <= 1) return names.join('');
    return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
}

function formatVenue(item, year) {
    if (item.itemType === 'journalArticle') {
        return `${item.journalAbbreviation} <b>${item.volume}</b>, ${item.pages} (${year})`;
    } else if (item.itemType === 'preprint') {
        return `arXiv:${item.archiveID.replace(/^arXiv:/, '')} (${year})`;
    } else if (item.itemType === 'conferencePaper') {
        return `${item.journalAbbreviation || item.publicationTitle}, ${item.pages.replace('-', '–')} (${year})`;
    }
    return year;
}

function buildTable(data) {
    const table = document.getElementById('myTable');
    // ISO dates (YYYY, YYYY-MM or YYYY-MM-DD) sort correctly as strings
    data.sort((a, b) => b.date.localeCompare(a.date));

    const count = document.getElementById('pub-count');
    if (count) count.textContent = data.length;

    let rows = '';
    let lastYear = null;
    data.forEach((item, i) => {
        const year = item.date.slice(0, 4);
        const links = [];
        if (item.arxiv) {
            links.push(`<a class="pub-link" href="https://arxiv.org/abs/${item.arxiv}" target="_blank" rel="noopener">arXiv</a>`);
        }
        links.push(`<button type="button" class="pub-link" aria-expanded="false" aria-controls="abstract${i}" onclick="toggleAbstract(this)">Abstract</button>`);

        rows += `<tr${year !== lastYear && lastYear !== null ? ' class="year-start"' : ''}>
        <td class="pub-year">${year !== lastYear ? year : ''}</td>
        <td>
            <a class="pub-title" href="${item.url}" target="_blank" rel="noopener">${item.title}</a>
            <div class="pub-authors">${formatAuthors(item.creators)}</div>
            <div class="pub-venue"><a href="${item.url}" target="_blank" rel="noopener">${formatVenue(item, year)}</a>${item.mynote ? ' ' + item.mynote : ''}</div>
            <div class="pub-links">${links.join('')}</div>
            <div class="pub-abstract" id="abstract${i}" hidden>${item.abstractNote || 'No abstract available.'}</div>
        </td>
    </tr>`;
        lastYear = year;
    });
    table.innerHTML = rows;
}
