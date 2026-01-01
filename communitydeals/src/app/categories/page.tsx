import Category from "@/components/category";
import Header from "@/components/header";

import CategoriesData from './CategoriesData.json'

function Categories() {

    const alldata = CategoriesData

    return (
        <>
            <Header search={false}/>
            <div className="p-[30px] mb-[20px]">
                {Object.entries(alldata).map((data, index)=> <Category key={index} products={data} />)}
            </div>
        </>
    );
}

export default Categories;