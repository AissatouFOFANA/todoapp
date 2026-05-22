// App Todo simple
// Swipe droite = compléter, Swipe gauche = supprimer

var tasks = [];
var searchTerm = '';

$(document).ready(function () {
    loadTasks();
    renderList();

    // Entrée pour ajouter
    $('#taskTitle').on('keypress', function (e) {
        if (e.which === 13) {
            e.preventDefault();
            addTask();
        }
    });

    // Swipe droite -> compléter / décompléter
    $('#taskList').on('swiperight', 'li', function () {
        var id = $(this).data('id');
        var task = tasks.find(function (t) { return t.id === id; });
        if (!task) return;
        task.completed = !task.completed;
        $(this).addClass('swipe-complete');
        saveTasks();
        setTimeout(renderList, 250);
    });

    // Swipe gauche -> supprimer
    $('#taskList').on('swipeleft', 'li', function () {
        var id = $(this).data('id');
        $(this).addClass('swipe-delete');
        setTimeout(function () {
            tasks = tasks.filter(function (t) { return t.id !== id; });
            saveTasks();
            renderList();
        }, 300);
    });
});

function addTask() {
    var input = document.getElementById('taskTitle');
    var title = input.value.trim();
    if (!title) {
        input.focus();
        return;
    }
    tasks.unshift({
        id: Date.now(),
        title: title,
        completed: false
    });
    saveTasks();
    renderList();
    input.value = '';
    input.focus();
}

function filterTasks() {
    searchTerm = document.getElementById('searchInput').value.toLowerCase();
    renderList();
}

function renderList() {
    var $list = $('#taskList');
    $list.empty();

    var visible = tasks.filter(function (t) {
        return !searchTerm || t.title.toLowerCase().indexOf(searchTerm) !== -1;
    });

    if (tasks.length === 0) {
        $('#emptyState').text('Aucune tâche pour le moment').show();
        $('#counter').text('');
    } else if (visible.length === 0) {
        $('#emptyState').text('Aucun résultat').show();
        var done = tasks.filter(function (t) { return t.completed; }).length;
        $('#counter').text(done + ' / ' + tasks.length + ' terminée(s)');
    } else {
        $('#emptyState').hide();
        var done = tasks.filter(function (t) { return t.completed; }).length;
        $('#counter').text(done + ' / ' + tasks.length + ' terminée(s)');
    }

    visible.forEach(function (task) {
        var cls = task.completed ? 'task-item completed' : 'task-item';
        var $li = $(
            '<li data-id="' + task.id + '" class="' + cls + '">' +
                '<span class="task-check">✓</span>' +
                '<span class="task-title">' + escapeHtml(task.title) + '</span>' +
            '</li>'
        );
        $list.append($li);
    });
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasks() {
    var data = localStorage.getItem('tasks');
    tasks = data ? JSON.parse(data) : [];
}

function escapeHtml(str) {
    return $('<div>').text(str).html();
}
