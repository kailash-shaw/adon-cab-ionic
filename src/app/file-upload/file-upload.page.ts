import {
  Component,
  OnInit,
  Renderer2,
  ChangeDetectorRef
} from '@angular/core';
import {
  ActionSheetController,
  Platform,
  ToastController,
  LoadingController,
  AlertController,
  ModalController
} from '@ionic/angular';

import {
  HttpClient,
  HttpHeaders
} from '@angular/common/http';
import { ImageViewerComponent } from '../shared/components/image-viewer/image-viewer.component';
import { Router, ActivatedRoute } from '@angular/router';
import {
  Camera,
  CameraOptions,
  PictureSourceType
} from '@ionic-native/camera/ngx';
import { File, FileEntry } from '@ionic-native/file/ngx';
import { WebView } from '@ionic-native/ionic-webview/ngx';
import { Storage } from '@ionic/storage';
import { FilePath } from '@ionic-native/file-path/ngx';

import { finalize } from 'rxjs/operators';

const STORAGE_KEY ='acc_images';

import { ApiService } from '../services/api.service';

import { NetworkService, ConnectionStatus } from '../services/offline/network.service';


import dateFormat from 'date-and-time';




@Component( {
  selector: 'app-file-upload',
  templateUrl: './file-upload.page.html',
  styleUrls: ['./file-upload.page.scss'],
} )
export class FileUploadPage implements OnInit {
  res: any;
  keepLogin =true;
  loginErr ={
    errStatus: false,
    msg: ''
  };

  slideOpts ={
    initialSlide: 0,
    speed: 400
  };

  validateSubmitBtn =true;

  url: any ='upload-files';
  // uploadUrl: any ='http://qrcode.inventorymanagementsolutions.in/api/upload-files';

  taskDetailUrl: any ='campaign-list';


  task_id: any;
  job_type: any;

  images =[];



  typeId: any;
  pageTitle: any;
  jobDetail: any;

  quest: any;
  fullData: any;

  postData =[];
  postImage =[];
  catIndex: any;


  arrLen: any;
  incrLen: any;
  incrImg: any =0;
  arrImg: any;

  userInfo: any;

  sync: any;

  constructor(

    private activatedRoute: ActivatedRoute,
    private router: ActivatedRoute,
    private route: Router,
    private network: NetworkService,
    // private data: MasterDataService,

    public alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    public modalController: ModalController,
    // private helperService: HelperService,
    private api: ApiService,
    private renderer: Renderer2,

    private camera: Camera,
    private file: File,
    private http: HttpClient,
    private webview: WebView,
    private actionSheetController: ActionSheetController,
    private toastController: ToastController,
    private storage: Storage,
    private plt: Platform,
    private loadingController: LoadingController,
    private ref: ChangeDetectorRef,
    private filePath: FilePath
  ) { }

  async ngOnInit() {
    await this.load();
  }

  async load() {

    /***:- campaign id -:***/
    this.task_id = this.activatedRoute.snapshot.paramMap.get( 'task_id' );

    this.userInfo = JSON.parse( localStorage.getItem( 'userInfo' ) );
    // this.job_type = localStorage.getItem( 'job_type' );

    this.fullData = [];

    /*this.fullData = [{
      image_path: 'http://qrcode.inventorymanagementsolutions.in/uploads/campaign_images/original/12082021173154.jpg',
      name: '12082021173154.jpg',
      clicked_date: this.changeDateFormat( new Date(), 'YYYY-MM-DD HH:mm:ss' ),
      location: ''
    },
    {
      image_path: 'http://qrcode.inventorymanagementsolutions.in/uploads/campaign_images/original/12082021173149.jpg',
      name: '12082021173149.jpg',
      clicked_date: this.changeDateFormat( new Date(), 'YYYY-MM-DD HH:mm:ss' ),
      location: ''
    },
    {
      image_path: 'http://qrcode.inventorymanagementsolutions.in/uploads/campaign_images/original/12082021173143.jpg',
      name: '12082021173143.jpg',
      clicked_date: this.changeDateFormat( new Date(), 'YYYY-MM-DD HH:mm:ss' ),
      location: ''
    },
    {
      image_path: 'http://qrcode.inventorymanagementsolutions.in/uploads/campaign_images/original/12082021173137.jpg',
      name: '12082021173137.jpg',
      clicked_date: this.changeDateFormat( new Date(), 'YYYY-MM-DD HH:mm:ss' ),
      location: ''
    }];*/



    await this.getJobDetail();
  }

  async getJobDetail() {
    await this.api.authApiGetData( `${this.taskDetailUrl}/${this.task_id}`, true ).then( async ( res: any ) => {
      // console.log( 'resres', res );

      this.jobDetail = await res.campaginList;


    },
      err => {
        console.log( 'err', err );
        if ( err.status === 401 ) {
          alert( err.error.message );
          localStorage.clear();
          this.route.navigate( ['/login'] );
        } else {
          alert( 'ngOnInit:=>' + JSON.stringify( err ) );
        }
      } );
  }




  pathForImage( img ) {
    if ( img === null ) {
      return '';
    } else {
      const converted =this.webview.convertFileSrc( img );
      return converted;
    }
  }

  async presentToast( text ) {
    const toast =await this.toastController.create( {
      message: text,
      position: 'bottom',
      duration: 3000
    } );
    toast.present();
  }

  /***:- select images -:****/
  async selectImage() {
    const actionSheet =await this.actionSheetController.create( {
      header: 'Select Image source',
      buttons: [
        {
          text: 'Open from Gallery',
          handler: () => {
            this.takePicture( this.camera.PictureSourceType.PHOTOLIBRARY );
          }
        },
        {
          text: 'Use Camera',
          handler: () => {

            this.takePicture( this.camera.PictureSourceType.CAMERA );

          }
        },
        {
          text: 'Cancel',
          role: 'cancel'
        }
      ]
    } );
    await actionSheet.present();
  }

  takePicture( sourceType: PictureSourceType ) {
    // sourceType : this.camera.PictureSourceType.CAMERA,
    const options: CameraOptions ={
      quality: 10,
      sourceType,
      saveToPhotoAlbum: false,
      correctOrientation: true
    };

    this.camera.getPicture( options ).then( imagePath => {
      if ( this.plt.is( 'android' ) && sourceType === this.camera.PictureSourceType.PHOTOLIBRARY ) {
        this.filePath.resolveNativePath( imagePath ).then( filePath => {
          const correctPath =filePath.substr( 0, filePath.lastIndexOf( '/' ) + 1 );
          const currentName =imagePath.substring(
            imagePath.lastIndexOf( '/' ) + 1,
            imagePath.lastIndexOf( '?' )
          );
          const d =+new Date(),
            newFileName =d + '.jpg';
          this.copyFileToLocalDir(
            correctPath,
            currentName,
            newFileName
          );
        } );
      } else {
        const currentName =imagePath.substr( imagePath.lastIndexOf( '/' ) + 1 );
        const correctPath =imagePath.substr( 0, imagePath.lastIndexOf( '/' ) + 1 );
        const d =+new Date(),
          newFileName =d + '.jpg';
        this.copyFileToLocalDir( correctPath, currentName, newFileName );
      }
    } );
  }
  copyFileToLocalDir( namePath, currentName, newFileName ) {
    this.file
      .copyFile( namePath, currentName, this.file.dataDirectory, newFileName )
      .then(
        success => {
          this.updateStoredImages( newFileName );
        },
        err => {
          // alert( 'Error while storing file.'+JSON.stringify( err ) );

          console.log( 'err', err );
          if ( err.status === 401 ) {
            alert( err.error.message );
            localStorage.clear();
            this.route.navigate( ['/login'] );
          } else {
            alert( 'ngOnInit:=>' + JSON.stringify( err ) );
            this.presentToast( 'Error while storing file.' );
          }



        }
      );
  }


  async updateStoredImages( name ) {
    this.storage.get( STORAGE_KEY ).then( async images => {
      const arr =JSON.parse( images );
      if ( !arr ) {
        const newImages =[name];
        this.storage.set( STORAGE_KEY, JSON.stringify( newImages ) );
      } else {
        arr.push( name );
        this.storage.set( STORAGE_KEY, JSON.stringify( arr ) );
      }

      const filePath =this.file.dataDirectory + name;
      const resPath =this.pathForImage( filePath );

      const newEntry ={
        name,
        image_path: resPath,

        clicked_date: this.changeDateFormat( new Date(), 'YYYY-MM-DD HH:mm:ss' ),
        location: '',
        filePath
      };


      // this.fullData=[newEntry, ...this.fullData];

      this.fullData.push( newEntry );
      this.checkEmptyValue();
      this.ref.detectChanges(); // trigger change detection cycle
    } );
  }

  async startUpload1() {

    this.incrLen = 0;
    this.arrLen = this.postImage.length;
    // await this.uploadImageData();

    this.fullData.map( async ( imgEntry ) => {

      const imgData =new FormData();

      imgData.append( 'file', imgEntry.name );
      imgData.append( 'clicked_date', imgEntry.clicked_date );
      imgData.append( 'task_id', this.task_id );


      const loading =await this.loadingController.create();
      await loading.present();



      await this.http.post( this.url, imgData ).pipe( finalize( () => {
        loading.dismiss();
      } )
      ).subscribe( async ( res: any ) => {

        console.log( `res=>${res}` );

        if ( res ) {
          console.log( res );
        } else {
          this.presentToast( 'File upload failed.' );
        }
      } );
    } );


  }

  /***:- post api data -:***/
  async startUpload() {

    if ( this.fullData.length === 0 ) {
      alert( 'Please upload at least one file' );
      return false;
    }

    this.incrLen = 0;
    this.arrLen = this.fullData.length;
    // await this.uploadImageData();
    const loading =await this.loadingCtrl.create();
    await loading.present();

    return new Promise( async ( resolve, reject ) => {

      await this.uploadImageData();
      await loading.dismiss();
      return resolve( true );

    } );
  }



  async uploadImageData() {
    if ( this.incrLen < this.arrLen ) {

      const imgEntry: any =this.fullData[this.incrLen];

      await this.file.resolveLocalFilesystemUrl( imgEntry.filePath ).then( async entry => {
        await ( entry as FileEntry ).file( async file => {
          const reader =new FileReader();
          const imgData =new FormData();
          reader.onloadend = async () => {
            const imgBlob =new Blob( [reader.result], {
              type: file.type
            } );

            /*alert( file.name );
            alert( imgEntry.clicked_date );
            alert( imgEntry.location );
            alert( this.task_id );*/

            imgData.append( 'file', imgBlob, file.name );
            imgData.append( 'clicked_date', imgEntry.clicked_date );
            imgData.append( 'location', imgEntry.location );
            imgData.append( 'campaign_id', this.task_id );
          };
          reader.readAsArrayBuffer( file );
          const loading =await this.loadingController.create();
          await loading.present();






          await this.api.authApiPostFile( this.url, imgData, true ).then(
            async ( res: any ) => {

              loading.dismiss();
              if ( res.status ) {
                this.incrLen++;
                // this.incrLen=this.incrLen;
                // await this.deleteFileFromLocalStorage( imgEntry );
                await this.uploadImageData();
                // alert( this.incrLen );
                // loading.dismiss();
              } else {
                alert( JSON.stringify( res.msg ) );
                this.presentToast( 'File upload failed.' );
                this.loginErr.errStatus = true;
                this.loginErr.msg = res.msg;

                setTimeout( () => {
                  this.loginErr.errStatus = false;
                }, 10000 );

                // loading.dismiss();
              }
            },
            err => {
              console.log( 'err', err );
              if ( err.status === 401 ) {
                alert( err.error.message );
                localStorage.clear();
                this.route.navigate( ['/login'] );
              } else {
                alert( 'ngOnInit:=>' + JSON.stringify( err ) );
              }
            }


          ).catch( err => {
            console.log( 'err', err );
            if ( err.status === 401 ) {
              alert( err.error.message );
              localStorage.clear();
              this.route.navigate( ['/login'] );
            } else {
              alert( err );
              this.presentToast( 'Error while reading file.' );
            }


          } );






          /*const token =localStorage.getItem( 'token' );
          const header =new HttpHeaders();
          header.append( 'Authorization', 'Bearer ' + token );
          header.append( 'Content-Type', 'multipart/form-data' );
          header.append( 'Accept', 'application/json' );

          await this.http.post( this.uploadUrl, imgData, { headers: header } ).pipe( finalize( () => {
            loading.dismiss();
          } )
          ).subscribe( async ( res: any ) => {
            alert( res );
            if ( res.status ) {
              alert( this.incrLen );
              this.incrLen++;
              // this.incrLen=this.incrLen;
              // await this.deleteFileFromLocalStorage( imgEntry );
              await this.uploadImageData();
            } else {

              alert( JSON.stringify( res.msg ) );
              this.presentToast( 'File upload failed.' );
              this.loginErr.errStatus = true;
              this.loginErr.msg = res.msg;

              setTimeout( () => {
                this.loginErr.errStatus = false;
              }, 10000 );

              loading.dismiss();
              this.presentToast( 'File upload failed.' );
            }
          } );*/

        } );
      } )
        .catch( err => {
          console.log( 'err', err );
          if ( err.status === 401 ) {
            alert( err.error.message );
            localStorage.clear();
            this.route.navigate( ['/login'] );
          } else {
            alert( 'ngOnInit:=>' + JSON.stringify( err ) );

            this.presentToast( 'Error while reading file.' );
          }



        } );


    } else {
      if ( this.incrLen === this.arrLen ) {
        this.fullData = [];
        const loading =await this.loadingCtrl.create();
        await loading.present();

        this.route.navigate( ['/task-complete/'+this.task_id+'/' + this.arrLen] )
          .then( async () => {
            await loading.dismiss();

            return;
          } );

      }
    }
  }

  /****:- delete uploaded image -:****/
  async deleteImage( index, imgEntry ) {

    const prompt =await this.alertCtrl.create( {
      cssClass: 'alertCtrl',
      header: 'Are you sure want to delete ?',
      id: 'alertCtrl',
      // message: 'Are you sure want to delete',
      buttons: [
        {
          text: 'No',
          role: 'cancel',

          cssClass: 'danger',
          handler: data => { }
        },
        {
          text: 'Yes',
          cssClass: 'success',
          handler: async data => {
            await this.deleteFileFromLocalStorage( imgEntry );
            this.fullData.splice( index, 1 );
            this.checkEmptyValue();
          }
        }
      ],
      backdropDismiss: false
    } );
    await prompt.present();
  }


  deleteFileFromLocalStorage( imgEntry: any ) {
    this.storage.get( STORAGE_KEY ).then( images => {
      const arr =JSON.parse( images );
      const filtered =arr.filter( name => name !== imgEntry.name );
      this.storage.set( STORAGE_KEY, JSON.stringify( filtered ) );

      const correctPath =imgEntry.filePath.substr( 0, imgEntry.filePath.lastIndexOf( '/' ) + 1 );

      this.file.removeFile( correctPath, imgEntry.name ).then( res => {
        this.ref.detectChanges(); // trigger change detection cycle
        this.presentToast( 'File removed.' );
      }, err => console.log( 'local file delete error :' + JSON.stringify( err ) ) );
    }, err => console.log( 'storage file error: ' + JSON.stringify( err ) ) );
  }

  async picZoom( src: string, note: string ) {
    // this.helperService.alert(this.domSanitizer.bypassSecurityTrustUrl(src));
    const modal =await this.modalController.create( {
      component: ImageViewerComponent,
      componentProps: {
        imgSource: src,
        imgTitle: note,
        imgDescription: src
      },
      cssClass: 'modal-fullscreen',
      keyboardClose: true,
      showBackdrop: true
    } );

    return await modal.present();
  }

  /***:- update array -:***/
  async updateOpt( e, index, type ) {
    this.fullData = await this.fullData.map( ( val, i ) => {
      if ( i === index ) {
        val[type] = e.detail.value;
      }
      return val;
    } );
    this.checkEmptyValue();
  }


  checkEmptyValue() {
    let count =0;
    this.fullData.map( ( e, i ) => {
      if ( !e.width||!e.height || !e.length ) {
        count++;
      }
    } );

    if ( count > 0 ) {
      this.validateSubmitBtn = true;
    } else {
      this.validateSubmitBtn = false;
    }
  }


  changeDateFormat( date=new Date(), format='DD-MM-YYYY' ) {
    if ( date ) {
      date = dateFormat.format( date, format );
    }
    return date;
  }


}
