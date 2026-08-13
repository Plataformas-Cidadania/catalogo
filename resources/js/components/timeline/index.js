const TimelineIndex = () => {

    const { useEffect, useState } = React;

    const [areas, setAreas] = useState({});
    const [timelines, setTimelines] = useState([]);

    useEffect(() => {
        getPoliticas();
    }, []);

    useEffect(() => {
        timelines.forEach((item, key) => {
            timeline(document.querySelectorAll('#timeline' + key), {
                mode: 'horizontal',
                visibleItems: 4
            });
        });
    }, [timelines]);

    const getPoliticas = () => {
        return axios.get('api/politica/timeline').then((result) => {
            let politicas = result.data;
            politicas = politicas.sort((a, b) => (parseInt(a.ano.substring(0, 4)) > parseInt(b.ano.substring(0, 4))) ? 1 : -1);
            let newAreas = groupByAreas(politicas);
            newAreas = Object.keys(newAreas).sort().reduce((acc, currValue) => {
                acc[currValue] = newAreas[currValue];
                return acc;
            }, {});
            setAreas(newAreas);
        });
    };

    const groupByAreas = (data) => {
        let newAreas = {};
        data.forEach((item) => {
            if (!newAreas.hasOwnProperty(item.area)) {
                newAreas[item.area] = {};
            }
            if (!newAreas[item.area].hasOwnProperty(item.ano.substring(0, 4))) {
                newAreas[item.area][item.ano.substring(0, 4)] = [];
            }
            newAreas[item.area][item.ano.substring(0, 4)].push({
                id: item.id,
                nome_politica: item.nome,
                area_id: item.area_id,
            });
        });

        return newAreas;
    };

    const addRemoveTimeline = (area, area_id) => {
        let newTimelines = [...timelines];

        if (newTimelines.find((item) => item.area === area)) {
            newTimelines = newTimelines.filter((item) => item.area !== area);
            setTimelines(newTimelines);
            return;
        }

        newTimelines.unshift({
            area: area,
            area_id: area_id,
            anos: areas[area]
        });
        setTimelines(newTimelines);
    };

    const removeTimeLine = (area) => {
        let newTimelines = [...timelines];
        newTimelines = newTimelines.filter((item) => item.area !== area);
        setTimelines(newTimelines);
    };

    return (
        <div className="container">
            <div className="row">
                <div className="col-md-3">
                    <h3>Areas Tematicas</h3>
                    <ul className="menu-left">
                        {
                            Object.entries(areas).map((area, key) => {
                                const area_id = area[1][Object.keys(area[1])[0]][0].area_id;
                                return (
                                    <li
                                        key={"area_" + key}
                                        onClick={() => addRemoveTimeline(area[0], area_id)}
                                        style={{
                                            cursor: 'pointer',
                                            backgroundColor: (timelines.find((item) => item.area === area[0]) ? "#f6f6f6" : "#fff")
                                        }}
                                        className="list-group-item-theme">
                                        <a>{area[0]}</a>
                                    </li>
                                );
                            })
                        }
                    </ul>
                </div>
                <div className="col-md-9">
                    <div className="row">
                        <div className="col-12" style={{ display: (timelines.length > 0 ? 'none' : '') }}>
                            <h3 className="text-center" style={{ backgroundColor: '#f6f6f6', padding: '30px' }}>Selecione uma Area Tematica para adicionar a linha do tempo</h3>
                        </div>
                        <div className="col-12">
                            {
                                timelines.length > 0 ? (
                                    <div style={{ padding: '10px', backgroundColor: '#f6f6f6' }}>
                                        <strong>Areas Selecionadas: </strong><br />
                                        {
                                            timelines.map((item, key) => {
                                                return (
                                                    <button
                                                        key={"filtro" + key}
                                                        className="btn btn-sm btn-default"
                                                        style={{ color: "#575757", border: "solid 1px #ccc", margin: "3px" }}
                                                        onClick={() => removeTimeLine(item.area)}
                                                    >
                                                        <i className="fa fa-times" />&nbsp;{item.area}
                                                    </button>
                                                );
                                            })
                                        }
                                    </div>
                                ) : null
                            }
                            <br />
                        </div>
                        <div className="col-12">
                            {
                                timelines.map((item, key) => {
                                    return (
                                        <div key={item.area + "_timeline_" + key}>
                                            <h3>
                                                <div className="row">
                                                    <div className="col-md-10">{item.area}</div>
                                                    <div
                                                        className="col-md-1"
                                                        onClick={() => removeTimeLine(item.area)}
                                                        style={{ cursor: "pointer", textAlign: "right" }}
                                                    >
                                                        <i className="fa fa-times" />
                                                    </div>
                                                    <div className="col-md-1">
                                                        <a href={"/imprimir-timeline/" + item.area_id} target="_blank">
                                                            <i className="fas fa-print cursor" />
                                                        </a>
                                                    </div>
                                                </div>
                                            </h3>
                                            <hr />

                                            <Timeline id={'timeline' + key} item={item} area={item.area} />

                                            <br /><br />
                                        </div>
                                    );
                                })
                            }
                        </div>
                    </div>

                </div>
            </div>
        </div>

    );
};

ReactDOM.render(
    <TimelineIndex />,
    document.getElementById('timeline')
);
