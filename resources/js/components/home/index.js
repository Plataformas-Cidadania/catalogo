const Home = () => {

    const { useEffect, useState } = React;

    const [listaAtualizado, setListaAtualizado] = useState([]);
    const [divSelected, setDivSelected] = useState(1);
    const [divSelectedTipo, setDivSelectedTipo] = useState("mix");
    const [icon, setIcon] = useState('chart');

    useEffect(() => {
        frequenciaPoliticaPorTipo();
    }, []);

    const updateLista = (index, data) => {
        setListaAtualizado((current) => {
            const next = [...current];
            next[index] = data;
            return next;
        });
    };

    const frequenciaPoliticaPorTipo = () => {
        return axios.get('api/metricas/frequencia_politica_por_tipo').then((result) => {
            updateLista(0, result.data);
            setDivSelected(result.data.id);
            setDivSelectedTipo(result.data.tipo);
            return politicasPorAno();
        }).catch((error) => {
            console.log(error);
        });
    };

    const politicasPorAno = () => {
        return axios.get('api/metricas/politicas_por_ano').then((result) => {
            updateLista(1, result.data);
            return frequenciaPoliticaPorInstrumento();
        }).catch((error) => {
            console.log(error);
        });
    };

    const frequenciaPoliticaPorInstrumento = () => {
        return axios.get('api/metricas/frequencia_politica_por_instrumento').then((result) => {
            updateLista(2, result.data);
            return frequenciaPoliticaPorPublicoAlvo();
        }).catch((error) => {
            console.log(error);
        });
    };

    const frequenciaPoliticaPorPublicoAlvo = () => {
        return axios.get('api/metricas/frequencia_politica_por_publico_alvo').then((result) => {
            updateLista(3, result.data);
            return frequenciaPoliticaPorGrandeArea();
        }).catch((error) => {
            console.log(error);
        });
    };

    const frequenciaPoliticaPorGrandeArea = () => {
        return axios.get('api/metricas/frequencia_politica_por_grande_area').then((result) => {
            updateLista(4, result.data);
            return frequenciaPoliticaPorCategoria();
        }).catch((error) => {
            console.log(error);
        });
    };

    const frequenciaPoliticaPorCategoria = () => {
        return axios.get('api/metricas/frequencia_politica_por_area').then((result) => {
            updateLista(5, result.data);
        }).catch((error) => {
            console.log(error);
        });
    };

    const clickChart = (id, tipo) => {
        setDivSelected(id);
        setDivSelectedTipo(tipo);
    };

    const clickIcon = (id, tipo) => {
        setIcon(tipo);
    };

    return (
        <div className="bg-lgt mt-5 mb-5">
            <div className="container">
                <div className="row">
                    <div className="col-md-3 mt-5 mb-5" >
                        <ul className="menu-left">
                            {
                                listaAtualizado.length > 0 ?
                                    listaAtualizado.filter(Boolean).map((item) => {
                                        return <li className={"list-group-item-theme  cursor " + (divSelected === item.id ? 'menu-left-active' : '')} onClick={() => clickChart(item.id, item.tipo)} key={'menu' + item.id}>
                                            <a href>{item.id} - {item.titulo}</a>
                                        </li>
                                    })
                                    :
                                    null
                            }

                        </ul>
                    </div>
                    <div className="col-md-9 mt-5 mb-5" >
                        <div className="table-responsive mb-3">
                        {
                            listaAtualizado.length > 0 ?
                                listaAtualizado.filter(Boolean).map((item, index) => {
                                    let selectedChart = "";
                                    if (divSelectedTipo === "mix") {
                                        selectedChart = <MixedChart id={'mix-chart' + item.id} series={item.series} labels={item.labels} />;
                                    }
                                    if (divSelectedTipo === "stacked") {
                                        selectedChart = <StackedChart id={'stackedChart'} series={item.series} labels={item.labels} />;
                                    }
                                    if (divSelectedTipo === "pie") {
                                        selectedChart = <PieChart id={'stackedChart'} series={item.series} labels={item.labels} width={1000} />;
                                    }
                                    return (
                                        <div style={{ display: divSelected === item.id ? '' : 'none' }} key={'abas' + item.id}>

                                            <div style={{ display: icon === 'chart' ? '' : 'none' }}>
                                                {selectedChart}
                                            </div>
                                            <div style={{ display: (icon === 'table' ? '' : 'none'), overflow: 'auto' }}>
                                                <Tables
                                                    series={item.series}
                                                    labels={item.labels}
                                                    index={index}
                                                    tipo={item.tipo}
                                                />
                                            </div>


                                            <br/><br/>

                                            <div onClick={() => clickIcon(item.id, 'table')} style={{ display: icon === 'chart' ? '' : 'none' }} className="cursor">
                                                <i className="fas fa-table fa-2x"/>
                                            </div>
                                            <div onClick={() => clickIcon(item.id, 'chart')} style={{ display: icon === 'table' ? '' : 'none' }} className="cursor">
                                                <i className="fas fa-chart-area fa-2x"/>
                                            </div>

                                            <div style={{ textAlign: 'right' }}><strong>Fonte: </strong>{item.fonte}</div>
                                        </div>
                                    );
                                })
                                :
                                null
                        }

                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

ReactDOM.render(
    <Home />,
    document.getElementById('home')
);
