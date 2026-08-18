'use strict';

var _slicedToArray = (function () { function sliceIterator(arr, i) { var _arr = []; var _n = true; var _d = false; var _e = undefined; try { for (var _i = arr[Symbol.iterator](), _s; !(_n = (_s = _i.next()).done); _n = true) { _arr.push(_s.value); if (i && _arr.length === i) break; } } catch (err) { _d = true; _e = err; } finally { try { if (!_n && _i['return']) _i['return'](); } finally { if (_d) throw _e; } } return _arr; } return function (arr, i) { if (Array.isArray(arr)) { return arr; } else if (Symbol.iterator in Object(arr)) { return sliceIterator(arr, i); } else { throw new TypeError('Invalid attempt to destructure non-iterable instance'); } }; })();

function _toConsumableArray(arr) { if (Array.isArray(arr)) { for (var i = 0, arr2 = Array(arr.length); i < arr.length; i++) arr2[i] = arr[i]; return arr2; } else { return Array.from(arr); } }

var Home = function Home() {
    var _React = React;
    var useEffect = _React.useEffect;
    var useState = _React.useState;

    var _useState = useState([]);

    var _useState2 = _slicedToArray(_useState, 2);

    var listaAtualizado = _useState2[0];
    var setListaAtualizado = _useState2[1];

    var _useState3 = useState(1);

    var _useState32 = _slicedToArray(_useState3, 2);

    var divSelected = _useState32[0];
    var setDivSelected = _useState32[1];

    var _useState4 = useState("mix");

    var _useState42 = _slicedToArray(_useState4, 2);

    var divSelectedTipo = _useState42[0];
    var setDivSelectedTipo = _useState42[1];

    var _useState5 = useState('chart');

    var _useState52 = _slicedToArray(_useState5, 2);

    var icon = _useState52[0];
    var setIcon = _useState52[1];

    useEffect(function () {
        frequenciaPoliticaPorTipo();
    }, []);

    var updateLista = function updateLista(index, data) {
        setListaAtualizado(function (current) {
            var next = [].concat(_toConsumableArray(current));
            next[index] = data;
            return next;
        });
    };

    var frequenciaPoliticaPorTipo = function frequenciaPoliticaPorTipo() {
        return axios.get('api/metricas/frequencia_politica_por_tipo').then(function (result) {
            updateLista(0, result.data);
            setDivSelected(result.data.id);
            setDivSelectedTipo(result.data.tipo);
            return politicasPorAno();
        })['catch'](function (error) {
            console.log(error);
        });
    };

    var politicasPorAno = function politicasPorAno() {
        return axios.get('api/metricas/politicas_por_ano').then(function (result) {
            updateLista(1, result.data);
            return frequenciaPoliticaPorInstrumento();
        })['catch'](function (error) {
            console.log(error);
        });
    };

    var frequenciaPoliticaPorInstrumento = function frequenciaPoliticaPorInstrumento() {
        return axios.get('api/metricas/frequencia_politica_por_instrumento').then(function (result) {
            updateLista(2, result.data);
            return frequenciaPoliticaPorPublicoAlvo();
        })['catch'](function (error) {
            console.log(error);
        });
    };

    var frequenciaPoliticaPorPublicoAlvo = function frequenciaPoliticaPorPublicoAlvo() {
        return axios.get('api/metricas/frequencia_politica_por_publico_alvo').then(function (result) {
            updateLista(3, result.data);
            return frequenciaPoliticaPorGrandeArea();
        })['catch'](function (error) {
            console.log(error);
        });
    };

    var frequenciaPoliticaPorGrandeArea = function frequenciaPoliticaPorGrandeArea() {
        return axios.get('api/metricas/frequencia_politica_por_grande_area').then(function (result) {
            updateLista(4, result.data);
            return frequenciaPoliticaPorCategoria();
        })['catch'](function (error) {
            console.log(error);
        });
    };

    var frequenciaPoliticaPorCategoria = function frequenciaPoliticaPorCategoria() {
        return axios.get('api/metricas/frequencia_politica_por_area').then(function (result) {
            updateLista(5, result.data);
        })['catch'](function (error) {
            console.log(error);
        });
    };

    var clickChart = function clickChart(id, tipo) {
        setDivSelected(id);
        setDivSelectedTipo(tipo);
    };

    var clickIcon = function clickIcon(id, tipo) {
        setIcon(tipo);
    };

    return React.createElement(
        'div',
        { className: 'bg-lgt mt-5 mb-5' },
        React.createElement(
            'div',
            { className: 'container' },
            React.createElement(
                'div',
                { className: 'row' },
                React.createElement(
                    'div',
                    { className: 'col-md-3 mt-5 mb-5' },
                    React.createElement(
                        'ul',
                        { className: 'menu-left' },
                        listaAtualizado.length > 0 ? listaAtualizado.filter(Boolean).map(function (item) {
                            return React.createElement(
                                'li',
                                { className: "list-group-item-theme  cursor " + (divSelected === item.id ? 'menu-left-active' : ''), onClick: function () {
                                        return clickChart(item.id, item.tipo);
                                    }, key: 'menu' + item.id },
                                React.createElement(
                                    'a',
                                    { href: true },
                                    item.id,
                                    ' - ',
                                    item.titulo
                                )
                            );
                        }) : null
                    )
                ),
                React.createElement(
                    'div',
                    { className: 'col-md-9 mt-5 mb-5' },
                    React.createElement(
                        'div',
                        { className: 'table-responsive mb-3' },
                        listaAtualizado.length > 0 ? listaAtualizado.filter(Boolean).map(function (item, index) {
                            var selectedChart = "";
                            if (divSelectedTipo === "mix") {
                                selectedChart = React.createElement(MixedChart, { id: 'mix-chart' + item.id, series: item.series, labels: item.labels });
                            }
                            if (divSelectedTipo === "stacked") {
                                selectedChart = React.createElement(StackedChart, { id: 'stackedChart', series: item.series, labels: item.labels });
                            }
                            if (divSelectedTipo === "pie") {
                                selectedChart = React.createElement(PieChart, { id: 'stackedChart', series: item.series, labels: item.labels, width: 1000 });
                            }
                            return React.createElement(
                                'div',
                                { style: { display: divSelected === item.id ? '' : 'none' }, key: 'abas' + item.id },
                                React.createElement(
                                    'div',
                                    { style: { display: icon === 'chart' ? '' : 'none' } },
                                    selectedChart
                                ),
                                React.createElement(
                                    'div',
                                    { style: { display: icon === 'table' ? '' : 'none', overflow: 'auto' } },
                                    React.createElement(Tables, {
                                        series: item.series,
                                        labels: item.labels,
                                        index: index,
                                        tipo: item.tipo
                                    })
                                ),
                                React.createElement('br', null),
                                React.createElement('br', null),
                                React.createElement(
                                    'div',
                                    { onClick: function () {
                                            return clickIcon(item.id, 'table');
                                        }, style: { display: icon === 'chart' ? '' : 'none' }, className: 'cursor' },
                                    React.createElement('i', { className: 'fas fa-table fa-2x' })
                                ),
                                React.createElement(
                                    'div',
                                    { onClick: function () {
                                            return clickIcon(item.id, 'chart');
                                        }, style: { display: icon === 'table' ? '' : 'none' }, className: 'cursor' },
                                    React.createElement('i', { className: 'fas fa-chart-area fa-2x' })
                                ),
                                React.createElement(
                                    'div',
                                    { style: { textAlign: 'right' } },
                                    React.createElement(
                                        'strong',
                                        null,
                                        'Fonte: '
                                    ),
                                    item.fonte
                                )
                            );
                        }) : null
                    )
                )
            )
        )
    );
};

ReactDOM.render(React.createElement(Home, null), document.getElementById('home'));