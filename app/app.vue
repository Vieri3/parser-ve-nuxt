<script setup lang="ts">

import { ref } from 'vue'

interface IParseUrl {
    title: string,
    link: string
};

interface IParsedData {
    file_name: string,
    str_data_out: string,
    table_data_out: string[]
}

const showTableArchives = ref<boolean>(false);
const showTableViews = ref<boolean>(false);
const showTableParsedData = ref<boolean>(false);
const showButtonLoadingParceArchives = ref<boolean>(true);

// данные с сервера 
const getDataArchives = ref<IParseUrl[]>([])
const getDataViews = ref<IParseUrl[]>([])
const getDataAfterParsing = ref<IParsedData[]>([])

// массив отмеченных чекбоксов
const selectedCheckedValuesInTableArchives = ref<string[] | []>([]);
const selectedCheckedValuesInTableViews = ref<string[] | []>([]);

const resetInTableArchivesCheckedAll = () => {
    selectedCheckedValuesInTableArchives.value = []
};
const selectInTableArchivesCheckedAll = () => {
    selectedCheckedValuesInTableArchives.value = getDataArchives.value.map(el => el.link)!
};
const resetInTableViewsCheckedAll = () => {
    selectedCheckedValuesInTableViews.value = []
};
const selectInTableViewsCheckedAll = () => {
    selectedCheckedValuesInTableViews.value = getDataViews.value.map(el => el.link)!
};

async function parsePageArchives() {
    getDataArchives.value = [];
    const targetWebsite = "https://www.virtual-economics.eu/index.php/VE/issue/archive";
    try {
        const data: IParseUrl[] = await $fetch(`/api/archives?url=${targetWebsite}`);
        getDataArchives.value = data;
        showButtonLoadingParceArchives.value = false;
        showTableArchives.value = true;
    } catch (err) {
        console.error(err)
    }
};

async function parsePageViews() {
    showTableArchives.value = false;
    showTableViews.value = true;
    getDataViews.value = [];
    try {
        for (const view_link of (selectedCheckedValuesInTableArchives.value as string[])) {
            const data: IParseUrl[] = await $fetch(`/api/views?url=${view_link}`);
            getDataViews.value.push(...data);
            // Небольшая задержка, чтобы не перегружать сервер
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
    } catch (err) {
        console.error(err)
    }
};

async function parseEveryOneView() {
    showTableViews.value = false;
    showTableParsedData.value = true;
    getDataAfterParsing.value = [];
    try {
        for (const link of (selectedCheckedValuesInTableViews.value as string[])) {
            const data: IParsedData = await $fetch(`/api/view?url=${link}`);
            getDataAfterParsing.value.push(data);
            // т.к. парсим не только страницу а и пдф
            await new Promise(resolve => setTimeout(resolve, 4000));
        }
    } catch (err) {
        console.error(err)
    }
};

async function downloadFile(file_name: string, file_data: string) {
    // тип для обычного текста
    const mime_type = 'text/plain';
    const file_extension = 'rdf';
    const blob = new Blob([file_data], { type: mime_type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file_name + '.' + file_extension
    // эмулируем клик и очищаем память
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url)
}

</script>

<template>
    <div class="container mx-auto flex flex-col justify-center">
        <h1 class="text-center text-2xl my-2">Welcome to the article parsing page</h1>
        <a
            class="text-blue-500 underline hover:text-red-500 hover:no-underline text-center text-2xl"
            href="https://www.virtual-economics.eu/index.php/VE/issue/archive"
            target="_blank"
        >virtual-economics.eu</a>
        <!--Button for first load link Archives-->
        <button
            v-if="showButtonLoadingParceArchives"
            @click="parsePageArchives"
            class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 mt-5 rounded"
        >Upload a table Archives</button>

        <!--table Archives-->
        <table
            v-if="showTableArchives"
            class="table-auto border-separate border border-gray-400"
        >
            <caption class="caption-top py-2">
                <h1 class="underline text-2xl font-bold">Table: Archives</h1>
                <div class="flex justify-between">

                    <div class="*:m-2 *:font-bold">
                        <button
                        v-if="selectedCheckedValuesInTableArchives.length > 0"
                        @click="parsePageViews"
                        class="bg-green-500 hover:bg-green-400 py-2 px-4 border-b-4 border-green-700 hover:border-green-500 rounded"
                        id="btn-archives-submit"
                        >execute</button>
                        <button
                        v-if="selectedCheckedValuesInTableArchives.length !== getDataArchives.length"
                        @click="selectInTableArchivesCheckedAll"
                        class="bg-amber-500 hover:bg-amber-400 py-2 px-4 border-b-4 border-amber-700 hover:border-amber-500 rounded"
                        id="btn-archives-submit"
                        >select all</button>
                        <button
                        v-if="selectedCheckedValuesInTableArchives.length > 0"
                        @click="resetInTableArchivesCheckedAll"
                        class="bg-red-500 hover:bg-red-400 py-2 px-4 border-b-4 border-red-700 hover:border-red-500 rounded"
                        id="btn-archives-reset"
                        >reset</button>
                    </div>
                    
                    <div class="*:font-bold content-end">
                        <span class="text-green-700 text-xl px-2">All: {{ getDataArchives.length }}</span>
                        <span class="text-amber-500 text-xl px-2">Selected: {{ selectedCheckedValuesInTableArchives.length }}</span>
                    </div>

                </div>
            </caption>

            <thead>
                <tr>
                    <th class="border border-gray-300 bg-gray-200">checkbox</th>
                    <th class="border border-gray-300 bg-gray-200">Archives</th>
                </tr>
            </thead>
            <tbody>

                <tr
                    v-for="res, idx in getDataArchives"
                    :key="idx"
                >
                    <td class="border border-gray-300 text-center">
                        <input
                            class="scale-150"
                            type="checkbox"
                            :value="res.link"
                            :id="idx.toString()"
                            v-model="selectedCheckedValuesInTableArchives"
                        >
                    </td>
                    <td class="border border-gray-300 text-center">
                        <a
                            class="text-blue-500 underline hover:text-red-500 hover:no-underline"
                            :href="res.link"
                            target="_blank"
                        >{{ res.title }}</a>
                    </td>
                </tr>

            </tbody>
        </table>

        <!--table Views-->
        <table
            v-if="showTableViews"
            class="table-auto border-separate border border-gray-400"
        >
            <caption class="caption-top py-2">
                <h1 class="underline text-2xl font-bold">Table: Views</h1>
                <div class="flex justify-between">
                    
                    <div class="*:m-2 *:font-bold">
                        <button
                            v-if="selectedCheckedValuesInTableViews.length > 0"
                            @click="parseEveryOneView"
                            class="bg-green-500 hover:bg-green-400 py-2 px-4 border-b-4 border-green-700 hover:border-green-500 rounded"
                            id="btn-archives-submit"
                        >execute</button>
                        <button
                            v-if="selectedCheckedValuesInTableViews.length !== getDataViews.length"
                            @click="selectInTableViewsCheckedAll"
                            class="bg-amber-500 hover:bg-amber-400 py-2 px-4 border-b-4 border-amber-700 hover:border-amber-500 rounded"
                            id="btn-archives-submit"
                        >select all</button>
                        <button
                            v-if="selectedCheckedValuesInTableViews.length > 0"
                            @click="resetInTableViewsCheckedAll"
                            class="bg-red-500 hover:bg-red-400 py-2 px-4 border-b-4 border-red-700 hover:border-red-500 rounded"
                            id="btn-archives-reset"
                        >reset</button>
                    </div>

                    <div class="*:font-bold content-end">
                        <span class="text-green-700 text-xl px-2">All: {{ getDataViews.length }}</span>
                        <span class="text-amber-500 text-xl px-2">Selected: {{ selectedCheckedValuesInTableViews.length }}</span>
                    </div>
                </div>
                
            </caption>
            <thead>
                <tr>
                    <th class="border border-gray-300 bg-gray-200 *:m-2">
                        checkbox
                    </th>
                    <th class="border border-gray-300 bg-gray-200">View</th>
                </tr>
            </thead>
            <tbody>
                <tr
                    v-for="res, idx in getDataViews"
                    :key="idx"
                >
                    <td class="border border-gray-300 text-center">
                        <input
                            class="scale-150"
                            type="checkbox"
                            :value="res.link"
                            :id="idx.toString()"
                            v-model="selectedCheckedValuesInTableViews"
                        >
                    </td>
                    <td class="border border-gray-300">
                        <a
                            class="text-blue-500 underline hover:text-red-500 hover:no-underline"
                            :href="res.link"
                            target="_blank"
                        >{{ res.title }}</a>
                    </td>
                </tr>

            </tbody>
        </table>

        <!--table Parsed Data -->
        <div v-if="showTableParsedData">
            <h1 class="text-center text-2xl font-bold">VIEWS</h1>
            <details
                class="py-2 my-1 bg-amber-500"
                v-for="res, idx in getDataAfterParsing"
                :key="idx"
            >
                <summary class="pl-5 cursor-pointer text-3xl">
                    <h1 class="font-bold text-3xl inline">{{ res.file_name }}</h1>
                    <div class="pl-8 text-xl"><small class="pr-3">download:</small>
                        <button
                            @click="downloadFile(res.file_name, res.str_data_out)"
                            class="text-blue-500 underline font-bold hover:text-green-900 hover:no-underline text-sm"
                        >{{ res.file_name }}.rdf</button>
                    </div>
                </summary>
                <table class="table-auto border-separate border border-black mx-3">
                    <tbody>
                        <tr v-for="pos in res.table_data_out">
                            <td class="border border-black font-bold min-w-[200px]">{{ pos[0] }}</td>
                            <td class="border border-black">{{ pos[1] }}</td>
                        </tr>
                    </tbody>
                </table>
                <!-- <pre class="pl-10">{{ res.str_data_out }}</pre> -->
            </details>
        </div>

    </div>
</template>
