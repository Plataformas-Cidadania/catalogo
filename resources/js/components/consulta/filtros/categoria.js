const Categoria = (props) => {

    const { useEffect, useState } = React;

    const [itemsSelected, setItemsSelected] = useState([]);
    const [items, setItems] = useState([]);

    useEffect(() => {
        listItems();
    }, []);

    const listItems = () => {
        return axios.get('api/categoria/').then((result) => {
            const newItems = result.data.sort((a, b) => (a.nome > b.nome) ? 1 : -1);
            setItems(newItems);
        });
    }

    useEffect(() => {
        if(itemsSelected.length > 0){
            props.addFilter({filter: 'categoria', value: itemsSelected});
            return;
        }
        props.removeFilter('categoria');
    }, [itemsSelected]);

    return (
        <div>
            <SearchField
                id="categoria"
                name="categoria"
                label="Subáreas"
                items={items}
                column="nome"
                selectItems={setItemsSelected}
                multiple={true}
            />
        </div>
    );
};
