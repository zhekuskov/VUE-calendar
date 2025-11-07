Vue.component('calendar-widget', {

    props: {
        initialDate: { type: String, default: '' }
    },

    template: '#calendar-template',

    data: function () {
        return {
            lang: 'ru',
            // Можно добавлять другие языка, переключение - циклично
            languages: ['ru', 'en'],
            today: new Date(),
            currentMonthDate: null,
            selectedDate: null,
            // TODO Языки и переводы вынести в отдельный файл
            monthNames: {
                ru: [
                    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
                    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
                ],
                en: [
                    'January', 'February', 'March', 'April', 'May', 'June',
                    'July', 'August', 'September', 'October', 'November', 'December'
                ]
            },
            weekDays: {
                ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
                en: ['Mon', 'Tus', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
            },
            langName: {
                ru: 'Русский',
                en: 'English'
            },
        };
    },

    created: function () {
        let startDate = this.parseInitialDate(this.initialDate) || this.today;

        // Первый день месяца
        this.currentMonthDate = new Date(
            startDate.getFullYear(),
            startDate.getMonth(),
            1
        );

        // Выбранная дата
        this.selectedDate = new Date(
            startDate.getFullYear(),
            startDate.getMonth(),
            startDate.getDate()
        );
    },

    computed: {
        currentYear: function () {
            return this.currentMonthDate.getFullYear();
        },

        currentMonthIndex: function () {
            return this.currentMonthDate.getMonth();
        },

        currentMonthName: function () {
            return this.monthNames[this.lang][this.currentMonthIndex];
        },

        currentLang: function () {
            return this.langName[this.lang];
        },

        currentWeekDays: function () {
            return this.weekDays[this.lang];
        },

        // Массив недель, каждая неделя — массив из 7 элементов.
        weeks: function () {
            let year = this.currentYear;
            let month = this.currentMonthIndex;

            let result = [];
            let week = [];

            let date = new Date(year, month, 1);

            let jsWeekDay = date.getDay();
            jsWeekDay = jsWeekDay === 0 ? 7 : jsWeekDay;

            // Пустые дни до первого числа
            let emptyBefore = jsWeekDay - 1;
            for (let i = 0; i < emptyBefore; i++) {
                week.push(null);
            }

            // Дни месяца
            while (date.getMonth() === month) {
                week.push(new Date(date));

                // Новая неделя
                if (week.length === 7) {
                    result.push(week);
                    week = [];
                }

                date.setDate(date.getDate() + 1);
            }

            // Дни после посднего дня месяца
            if (week.length > 0) {
                while (week.length < 7) {
                    week.push(null);
                }
                result.push(week);
            }

            return result;
        }
    },

    methods: {
        parseInitialDate: function (str) {
            // TODO подключить готовую библиотеу и не изабретать велосипед
            if (!str) return null;

            let parts = str.split('-');
            if (parts.length !== 3) return null;

            let year = parseInt(parts[0], 10);
            let month = parseInt(parts[1], 10); // 1–12
            let day = parseInt(parts[2], 10);

            if (!year || !month || !day) return null;

            let date = new Date(year, month - 1, day);

            if (
                date.getFullYear() !== year ||
                date.getMonth() !== month - 1 ||
                date.getDate() !== day
            ) {
                return null;
            }

            return date;
        },

        // Делаем строку в виде YYYY-MM-DD
        formatDate: function (date) {
            let y = date.getFullYear();
            let m = (date.getMonth() + 1).toString().padStart(2, '0');
            let d = date.getDate().toString().padStart(2, '0');
            return y + '-' + m + '-' + d;
        },

        // Переключаем язык
        toggleLang: function () {
            this.languages.push(this.languages.shift());
            this.lang = this.languages[0];
        },

        prevMonth: function () {
            this.currentMonthDate = new Date(
                this.currentYear,
                this.currentMonthIndex - 1,
                1
            );
        },

        nextMonth: function () {
            this.currentMonthDate = new Date(
                this.currentYear,
                this.currentMonthIndex + 1,
                1
            );
        },

        isToday: function (date) {
            if (!date) return false;
            return (
                date.getDate() === this.today.getDate() &&
                date.getMonth() === this.today.getMonth() &&
                date.getFullYear() === this.today.getFullYear()
            );
        },

        isSelected: function (date) {
            if (!date || !this.selectedDate) return false;
            return (
                date.getDate() === this.selectedDate.getDate() &&
                date.getMonth() === this.selectedDate.getMonth() &&
                date.getFullYear() === this.selectedDate.getFullYear()
            );
        },

        // Класс для дня
        dayCellClass: function (date) {
            if (!date) {
                return 'empty';
            }

            let classes = [];

            if (this.isToday(date)) {
                classes.push('today');
            }

            if (this.isSelected(date)) {
                classes.push('selected');
            }

            return classes.join(' ');
        },

        // Клик по дню
        onDayClick: function (date) {
            if (!date) return;

            this.selectedDate = date;

            // Отправляем наружу строку YYYY-MM-DD
            this.$emit('day-click', this.formatDate(date));
        }
    }
});


// Корень всего приложиния
new Vue({
    el: '#app',
    data: {
        selectedDate: ''
    },
    methods: {
        onDayClick: function (date) {
            this.selectedDate = date;
            console.log('Дата из компонента:', date);
        }
    }
});
