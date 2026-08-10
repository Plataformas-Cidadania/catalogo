<?php

namespace Cms\Controllers;

use Cms\Models\ImagemCms;
use Illuminate\Http\Request;

use App\Http\Requests;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Intervention\Image\Facades\Image;

class ModuloController extends Controller
{



    public function __construct()
    {
        $this->modulo = new \App\Models\Modulo;
        $this->campos = [
            'imagem', 'titulo', 'descricao', 'arquivo', 'slug', 'url', 'tipo_id', 'show', 'ativo', 'cmsuser_id', 'resumida', 'posicao',
        ];
        $this->pathImagem = public_path().'/imagens/modulos';
        $this->sizesImagem = [
            'xs' => ['width' => 140, 'height' => 79],
            'sm' => ['width' => 480, 'height' => 270],
            'md' => ['width' => 580, 'height' => 326],
            'lg' => ['width' => 1170, 'height' => 658]
        ];
        $this->widthOriginal = true;

        $this->pathArquivo = public_path().'/arquivos/modulos';
    }

    function index()
    {

        $tipos = \App\Models\Tipo::pluck('titulo', 'id')->all();
        $modulos = \App\Models\Modulo::orderBy('posicao')->orderBy('id')->get();
        //$idiomas = \App\Idioma::lists('titulo', 'id')->all();


        return view('cms::modulo.listar', ['modulos' => $modulos, 'tipos' => $tipos/*, 'idiomas' => $idiomas*/]);
    }

    public function listar(Request $request)
    {

        //Log::info('CAMPOS: '.$request->campos);

        //Auth::loginUsingId(2);

        $campos = explode(", ", $request->campos);

        $modulos = DB::table('cms.modulos')
            ->select($campos)
            ->where([
                [$request->campoPesquisa, 'ilike', "%$request->dadoPesquisa%"],
            ])
            ->orderBy($request->ordem, $request->sentido)
            ->paginate($request->itensPorPagina);
        return $modulos;
    }


    public function inserir(Request $request)
    {

        $data = $request->all();

        Log::info('cms.modulo.inserir.request', [
            'payload_modulo' => $request->input('modulo', []),
            'has_file' => $request->hasFile('file'),
            'has_arquivo' => $request->hasFile('arquivo'),
        ]);

        $data['modulo'] += ['cmsuser_id' => auth()->guard('cms')->user()->id];//adiciona id do usuario


        //verifica se o index do campo existe no array e caso não exista inserir o campo com valor vazio.
        foreach($this->campos as $campo){
            if(!array_key_exists($campo, $data)){
                $data['modulo'] += [$campo => ''];
            }
        }

        if(empty($data['modulo']['tipo_id'])){
            $data['modulo']['tipo_id'] = 0;
        }

        if(!isset($data['modulo']['ativo']) || $data['modulo']['ativo'] === ''){
            $data['modulo']['ativo'] = 1;
        }

        Log::info('cms.modulo.inserir.normalized', [
            'modulo' => $data['modulo'],
        ]);

        $file = $request->file('file');
        $arquivo = $request->file('arquivo');


        $successFile = true;
        if($file!=null){
            $filename = rand(1000,9999)."-".clean($file->getClientOriginalName());
            $imagemCms = new ImagemCms();
            $successFile = $imagemCms->inserir($file, $this->pathImagem, $filename, $this->sizesImagem, $this->widthOriginal);
            if($successFile){
                $data['modulo']['imagem'] = $filename;
            }
        }

        $successArquivo = true;
        if($arquivo!=null){
            $filenameArquivo = rand(1000,9999)."-".clean($arquivo->getClientOriginalName());
            $successArquivo = $arquivo->move($this->pathArquivo, $filenameArquivo);
            if($successArquivo){
                $data['modulo']['arquivo'] = $filenameArquivo;
            }
        }


        if($successFile && $successArquivo){
            $modulo = $this->modulo->create($data['modulo']);
            Log::info('cms.modulo.inserir.saved', [
                'id' => $modulo->id,
                'ativo' => $modulo->ativo,
                'titulo' => $modulo->titulo,
            ]);
            return $modulo;
        }else{
            Log::warning('cms.modulo.inserir.error', [
                'success_file' => $successFile,
                'success_arquivo' => $successArquivo,
                'modulo' => $data['modulo'],
            ]);
            return "erro";
        }


        return $this->modulo->create($data['modulo']);

    }

    public function detalhar($id)
    {
        $tipos = \App\Models\Tipo::pluck('titulo', 'id')->all();
        $modulo = $this->modulo->where([
            ['id', '=', $id],
        ])->firstOrFail();
        //$idiomas = \App\Idioma::lists('titulo', 'id')->all();

        return view('cms::modulo.detalhar', ['modulo' => $modulo, 'tipos' => $tipos/*, 'idiomas' => $idiomas*/]);
    }

    /*public function alterar(Request $request, $id)
    {
        $data = $request->all();
        $data['modulo'] += ['cmsuser_id' => auth()->guard('cms')->user()->id];//adiciona id do usuario

        //verifica se o index do campo existe no array e caso não exista inserir o campo com valor vazio.
        foreach($this->campos as $campo){
            if(!array_key_exists($campo, $data)){
                if($campo!='imagem'){
                    $data['modulo'] += [$campo => ''];
                }
            }
        }
        $modulo = $this->modulo->where([
            ['id', '=', $id],
        ])->firstOrFail();

        $file = $request->file('file');

        if($file!=null){
            $filename = rand(1000,9999)."-".clean($file->getClientOriginalName());
            $imagemCms = new ImagemCms();
            $success = $imagemCms->alterar($file, $this->pathImagem, $filename, $this->sizesImagem, $this->widthOriginal, $modulo);
            if($success){
                $data['modulo']['imagem'] = $filename;
                $modulo->update($data['modulo']);
                return $modulo->imagem;
            }else{
                return "erro";
            }
        }

        //remover imagem
        if($data['removerImagem']){
            $data['modulo']['imagem'] = '';
            if(file_exists($this->pathImagem."/".$modulo->imagem)) {
                unlink($this->pathImagem . "/" . $modulo->imagem);
            }
        }

        $modulo->update($data['modulo']);
        return "Gravado com sucesso";
    }*/

    public function alterar(Request $request, $id)
    {
        $data = $request->all();

        Log::info('cms.modulo.alterar.request', [
            'id' => $id,
            'payload_modulo' => $request->input('modulo', []),
            'remover_imagem' => $request->input('removerImagem'),
            'remover_arquivo' => $request->input('removerArquivo'),
            'has_file' => $request->hasFile('file'),
            'has_arquivo' => $request->hasFile('arquivo'),
        ]);

        //return $data;

        $data['modulo'] += ['cmsuser_id' => auth()->guard('cms')->user()->id];//adiciona id do usuario

        //verifica se o index do campo existe no array e caso não exista inserir o campo com valor vazio.
        foreach($this->campos as $campo){
            if(!array_key_exists($campo, $data)){
                if($campo!='imagem' && $campo!='arquivo'){
                    $data['modulo'] += [$campo => ''];
                }
            }
        }
        $modulo = $this->modulo->where([
            ['id', '=', $id],
        ])->firstOrFail();

        if(empty($data['modulo']['tipo_id'])){
            $data['modulo']['tipo_id'] = 0;
        }

        if(!isset($data['modulo']['ativo']) || $data['modulo']['ativo'] === ''){
            $data['modulo']['ativo'] = 1;
        }

        Log::info('cms.modulo.alterar.normalized', [
            'id' => $id,
            'modulo' => $data['modulo'],
        ]);

        $file = $request->file('file');
        $arquivo = $request->file('arquivo');

        //remover imagem
        if($data['removerImagem']){
            $data['modulo']['imagem'] = '';
            if(file_exists($this->pathImagem."/".$modulo->imagem)) {
                unlink($this->pathImagem . "/" . $modulo->imagem);
            }
        }


        if($data['removerArquivo']){
            $data['modulo']['arquivo'] = '';
            if(file_exists($this->pathArquivo."/".$modulo->arquivo)) {
                unlink($this->pathArquivo . "/" . $modulo->arquivo);
            }
        }

        $successFile = true;
        if($file!=null){
            $filename = rand(1000,9999)."-".clean($file->getClientOriginalName());
            $imagemCms = new ImagemCms();
            $successFile = $imagemCms->alterar($file, $this->pathImagem, $filename, $this->sizesImagem, $this->widthOriginal, $modulo);
            if($successFile){
                $data['modulo']['imagem'] = $filename;
            }
        }

        $successArquivo = true;
        if($arquivo!=null){
            $filenameArquivo = rand(1000,9999)."-".clean($arquivo->getClientOriginalName());
            $successArquivo = $arquivo->move($this->pathArquivo, $filenameArquivo);
            if($successArquivo){
                $data['modulo']['arquivo'] = $filenameArquivo;
            }
        }

        if($successFile && $successArquivo){

            $modulo->update($data['modulo']);
            $modulo->refresh();
            Log::info('cms.modulo.alterar.saved', [
                'id' => $modulo->id,
                'ativo' => $modulo->ativo,
                'titulo' => $modulo->titulo,
                'status' => $modulo->status,
                'tipo_id' => $modulo->tipo_id,
            ]);
            return $modulo->imagem;
        }else{
            Log::warning('cms.modulo.alterar.error', [
                'id' => $id,
                'success_file' => $successFile,
                'success_arquivo' => $successArquivo,
                'modulo' => $data['modulo'],
            ]);
            return "erro";
        }

        //$modulo->update($data['modulo']);
        //return "Gravado com sucesso";
    }

    public function excluir($id)
    {
        //Auth::loginUsingId(2);

        $modulo = $this->modulo->where([
            ['id', '=', $id],
        ])->firstOrFail();

        //remover imagens
        if(!empty($modulo->imagem)){
            //remover imagens
            $imagemCms = new ImagemCms();
            $imagemCms->excluir($this->pathImagem, $this->sizesImagem, $modulo);
        }


        if(!empty($modulo->arquivo)) {
            if (file_exists($this->pathArquivo . "/" . $modulo->arquivo)) {
                unlink($this->pathArquivo . "/" . $modulo->arquivo);
            }
        }

        $modulo->delete();

    }

    public function status($id)
    {
        $tipo_atual = DB::table('cms.modulos')->where('id', $id)->first();
        $status = $tipo_atual->status == 0 ? 1 : 0;
        DB::table('cms.modulos')->where('id', $id)->update(['status' => $status]);

    }

    public function positionUp($id)
    {
        $posicao_atual = DB::table('cms.modulos')->where('id', $id)->first();
        $upPosicao = $posicao_atual->posicao - 1;
        $posicao = $posicao_atual->posicao;

        DB::table('cms.modulos')->where('posicao', $upPosicao)->update(['posicao' => $posicao]);
        DB::table('cms.modulos')->where('id', $id)->update(['posicao' => $upPosicao]);
    }

    public function positionDown($id)
    {
        $posicao_atual = DB::table('cms.modulos')->where('id', $id)->first();
        $downPosicao = $posicao_atual->posicao + 1;
        $posicao = $posicao_atual->posicao;

        DB::table('cms.modulos')->where('posicao', $downPosicao)->update(['posicao' => $posicao]);
        DB::table('cms.modulos')->where('id', $id)->update(['posicao' => $downPosicao]);
    }


}
