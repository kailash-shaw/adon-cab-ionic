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
  HttpClient
} from '@angular/common/http';
import { ImageViewerComponent } from '../shared/components/image-viewer/image-viewer.component';
import { Router, ActivatedRoute } from '@angular/router';
import {
  Camera,
  CameraOptions,
  PictureSourceType
} from '@ionic-native/camera/ngx';

import { Crop } from '@ionic-native/crop/ngx';


import { File, FileEntry } from '@ionic-native/file/ngx';
import { WebView } from '@ionic-native/ionic-webview/ngx';
import { Storage } from '@ionic/storage';
import { FilePath } from '@ionic-native/file-path/ngx';

import { finalize } from 'rxjs/operators';

const STORAGE_KEY ='acc_images';

import { ApiService } from '../services/api.service';

import { NetworkService, ConnectionStatus } from '../services/offline/network.service';

import { EventsService } from '../services/events.service';

@Component( {
  selector: 'app-profile-update',
  templateUrl: './profile-update.page.html',
  styleUrls: ['./profile-update.page.scss'],
} )
export class ProfileUpdatePage implements OnInit {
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

  url: any ='update-profile';
  // url: any='http://localhost:9041/v1/api/user/file-testing';

  task_detail_url: any ='task_details.php?task_id=';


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
    private crop: Crop,

    private file: File,
    private http: HttpClient,
    private webview: WebView,
    private actionSheetController: ActionSheetController,
    private toastController: ToastController,
    private storage: Storage,
    private plt: Platform,
    private loadingController: LoadingController,
    private ref: ChangeDetectorRef,
    private filePath: FilePath,

    private events: EventsService
  ) { }

  async ngOnInit() {
    await this.load();
  }

  async load() {
    this.task_id = this.activatedRoute.snapshot.paramMap.get( 'task_id' );

    this.userInfo = JSON.parse( localStorage.getItem( 'userInfo' ) );
    // this.job_type = localStorage.getItem( 'job_type' );

    this.fullData = [];

    this.fullData = [{

      first_name: this.userInfo.first_name,
      last_name: this.userInfo.last_name,
      phone: this.userInfo.phone,
      address: this.userInfo.address,
      pincode: this.userInfo.pincode,
      district: this.userInfo.district,
      account_number: this.userInfo.account_number,
      account_holder_name: this.userInfo.account_holder_name,
      bank_name: this.userInfo.bank_name,
      ifsc_code: this.userInfo.ifsc_code,
      image_path: ( this.userInfo.profile ) ? this.userInfo.profile :'../../assets/sample-profile.png',



      // account_number: ( this.userInfo.account_number ) ? this.userInfo.account_number :'',
      // account_holder_name: ( this.userInfo.account_holder_name ) ? this.userInfo.account_holder_name :'',
      // bank_name: ( this.userInfo.bank_name ) ? this.userInfo.bank_name :'',
      // ifsc_code: ( this.userInfo.profile ) ? this.userInfo.ifsc_code :''




    }];

  }


  async getJobDetail() {
    await this.api.authApiPostFile( this.url, true ).then( async ( res: any ) => {
      this.jobDetail = await res.detail;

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
    );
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
          text: 'Load from Library',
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

      this.crop.crop( imagePath, { quality: 100, targetWidth: -1, targetHeight: -1 } ).then( async ( newImage ) => {

        imagePath = await newImage;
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
          imagePath = imagePath.split( '?' )[0];
          const copyPath =imagePath;
          const splitPath =copyPath.split( '/' );

          const imageName =splitPath[splitPath.length - 1];
          const filePath =imagePath.split( imageName )[0];
          const filePathName =imagePath.split( imageName )[1];

          const correctPath =filePath;
          const currentName =imageName;

          const d =+new Date(),
            newFileName =d + '.jpg';
          this.copyFileToLocalDir( correctPath, currentName, newFileName );
        }

        this.checkEmptyValue();
      },
        error => console.error( 'Error cropping image', error )
      );

    } );
  }


  cropImage( fileUrl ) {
    this.crop.crop( fileUrl, { quality: 50 } )
      .then(
        newPath => {
          // this.showCroppedImage( newPath.split( '?' )[0] )
        },
        error => {
          alert( 'Error cropping image' + error );
        }
      );
  }



  copyFileToLocalDir( namePath, currentName, newFileName ) {
    this.file
      .copyFile( namePath, currentName, this.file.dataDirectory, newFileName )
      .then(
        success => {
          this.updateStoredImages( newFileName );
        },
        err => {
          alert( 'Error while storing file.' + JSON.stringify( err ) );
          this.presentToast( 'Error while storing file.' );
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

      const user_info =this.fullData[0];
      const newEntry ={
        name,
        image_path: resPath,
        first_name: user_info.first_name,
        last_name: user_info.last_name,
        address: user_info.address,
        pincode: user_info.pincode,
        district: user_info.district,
        account_number: user_info.account_number,
        account_holder_name: user_info.account_holder_name,
        bank_name: user_info.bank_name,
        ifsc_code: user_info.ifsc_code,
        filePath
      };


      // this.fullData=[newEntry, ...this.fullData];

      this.fullData = [];
      this.fullData.push( newEntry );
      this.checkEmptyValue();
      this.validateSubmitBtn = true;
      this.ref.detectChanges(); // trigger change detection cycle
    } );
  }

  async startUpload1() {
    this.incrLen = 0;
    this.arrLen = this.postImage.length;
    // await this.uploadImageData();

    this.fullData.map( async ( imgEntry ) => {

      const imgData =new FormData();

      // imgData.append( 'file', imgBlob,imgEntry.name );
      imgData.append( 'file', 'file.name' );
      imgData.append( 'name', imgEntry.user_name );
      imgData.append( 'phone', imgEntry.phone );

      imgData.append( 'address', imgEntry.address );
      imgData.append( 'pincode', imgEntry.pincode );
      imgData.append( 'district', imgEntry.district );
      imgData.append( 'user_id', imgEntry.user_id );


      const loading =await this.loadingController.create();
      await loading.present();


      alert( 'url' );
      alert( this.url );
      await this.http.post( this.url, imgData ).pipe( finalize( () => {

        this.loginErr = {
          errStatus: true,
          msg: 'You have update your profile successfully.'
        };
        loading.dismiss();
      } )
      ).subscribe( async ( res: any ) => {

        alert( `res=>${res}` );
        alert( `res.status=>${res.status}` );
        if ( res ) {
          alert( res );
        } else {
          this.presentToast( 'File upload failed.' );
        }
      } );
    } );


  }

  /***:- post api data -:***/
  async startUpload() {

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

      const imgEntry =this.fullData[this.incrImg];
      if ( imgEntry.filePath ) {
        await this.file.resolveLocalFilesystemUrl( imgEntry.filePath ).then( async entry => {
          await ( entry as FileEntry ).file( async file => {
            const reader =new FileReader();
            const imgData =new FormData();
            reader.onloadend = async () => {
              const imgBlob =new Blob( [reader.result], {
                type: file.type
              } );

              if ( imgEntry.first_name === '' ) {
                alert( 'Please fill first name.' );
                return false;
              } else if ( imgEntry.first_name.length <= 3 ) {
                alert( 'Please fill first name more than 3 charectors.' );
                return false;
              }
              if ( imgEntry.last_name === '' ) {
                alert( 'Please fill first name.' );
                return false;
              } else if ( imgEntry.last_name.length <= 3 ) {
                alert( 'Please fill last name more than 3 charectors.' );
                return false;
              }


              if ( imgEntry.account_number === '' ) {
                alert( 'Please fill the account number.' );
                return false;
              }
              if ( imgEntry.pincode === '' ) {
                alert( 'Please fill the pincode.' );
                return false;
              }
              if ( imgEntry.district === '' ) {
                alert( 'Please select the district.' );
                return false;
              }
              if ( imgEntry.account_holder_name === '' ) {
                alert( 'Please fill the account holder name.' );
                return false;
              }
              if ( imgEntry.bank_name === '' ) {
                alert( 'Please fill the bank name.' );
                return false;
              }
              if ( imgEntry.ifsc_code === '' ) {
                alert( 'Please fill the ifsc code.' );
                return false;
              }



              imgData.append( 'file', imgBlob, file.name );
              imgData.append( 'first_name', imgEntry.first_name );
              imgData.append( 'last_name', imgEntry.last_name );

              imgData.append( 'address', imgEntry.address );
              imgData.append( 'pincode', imgEntry.pincode );
              imgData.append( 'district', imgEntry.district );
              imgData.append( 'account_number', imgEntry.account_number );
              imgData.append( 'account_holder_name', imgEntry.account_holder_name );
              imgData.append( 'bank_name', imgEntry.bank_name );
              imgData.append( 'ifsc_code', imgEntry.ifsc_code );


            };

            // alert( `file=>${file}` );
            reader.readAsArrayBuffer( file );
            const loading =await this.loadingController.create();
            await loading.present();





            await this.api.authApiPostFile( this.url, imgData, true ).then(
              async ( res: any ) => {

                loading.dismiss();
                if ( res.status ) {
                  /*this.incrLen++;

                  await this.uploadImageData();
                  alert( this.incrLen );*/





                  this.incrLen++;

                  await this.uploadImageData();
                  const user =await res.user;
                  localStorage.setItem( 'userInfo', JSON.stringify( user ) );


                  console.log( user );
                  localStorage.setItem( 'userInfo', JSON.stringify( user ) );
                  this.userInfo = JSON.parse( localStorage.getItem( 'userInfo' ) );



                  this.setData( user );
                  alert( 'You have update your profile successfully.' );

                  setTimeout( async () => {
                    await this.load();
                  }, 3000 );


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
                  alert( 'onSubmit:=>' + JSON.stringify( err ) );
                }
              }




            ).catch( err => {


              {
                console.log( 'err', err );
                if ( err.status === 401 ) {
                  alert( err.error.message );
                  localStorage.clear();
                  this.route.navigate( ['/login'] );
                } else {
                  alert( 'onSubmit:=>' + JSON.stringify( err ) );
                }
              }




            } );




            /* await this.http.post( this.url, imgData ).pipe( finalize( () => {
               loading.dismiss();
             } )
             ).subscribe( async ( res: any ) => {
               if ( res.status ) {
                 this.incrLen++;

                 await this.uploadImageData();
                 const data =res.detail[0];
                 this.setData( data );
                 alert( 'You have update your profile successfully.' );
               } else {
                 this.presentToast( 'File upload failed.' );
               }
             } );*/




          } );
        } ).catch( err => {
          this.presentToast( 'Error while reading file.' );
        } );

      } else {

        if ( imgEntry.first_name === '' ) {
          alert( 'Please fill the first name.' );
          return false;
        } else if ( imgEntry.first_name.length <= 3 ) {
          alert( 'Please fill the first name more than 3 charectors.' );
          return false;
        }
        if ( imgEntry.last_name === '' ) {
          alert( 'Please fill the last name.' );
          return false;
        } else if ( imgEntry.last_name.length <= 3 ) {
          alert( 'Please fill the last name more than 3 charectors.' );
          return false;
        }

        if ( imgEntry.pincode === '' ) {
          alert( 'Please fill the pincode.' );
          return false;
        }
        if ( imgEntry.district === '' ) {
          alert( 'Please select the district.' );
          return false;
        }




        if ( imgEntry.account_number === '' ) {
          alert( 'Please fill the account number.' );
          return false;
        }
        if ( imgEntry.account_holder_name === '' ) {
          alert( 'Please fill the account holder name.' );
          return false;
        }
        if ( imgEntry.bank_name === '' ) {
          alert( 'Please fill the bank name.' );
          return false;
        }
        if ( imgEntry.ifsc_code === '' ) {
          alert( 'Please fill the ifsc code.' );
          return false;
        }



        const imgData =new FormData();
        imgData.append( 'first_name', imgEntry.first_name );
        imgData.append( 'last_name', imgEntry.last_name );
        imgData.append( 'address', imgEntry.address );


        imgData.append( 'account_number', imgEntry.account_number );
        imgData.append( 'account_holder_name', imgEntry.account_holder_name );
        imgData.append( 'bank_name', imgEntry.bank_name );
        imgData.append( 'ifsc_code', imgEntry.ifsc_code );

        imgData.append( 'pincode', imgEntry.pincode );
        imgData.append( 'district', imgEntry.district );

        const loading =await this.loadingController.create();
        await loading.present();


        await this.api.authApiPostFile( this.url, imgData, true ).then(
          async ( res: any ) => {

            loading.dismiss();
            if ( res.status ) {
              /*this.incrLen++;

              await this.uploadImageData();
              alert( this.incrLen );*/





              this.incrLen++;

              await this.uploadImageData();
              const user =await res.user;

              console.log( user );
              localStorage.setItem( 'userInfo', JSON.stringify( user ) );
              this.userInfo = JSON.parse( localStorage.getItem( 'userInfo' ) );
              this.setData( user );
              alert( 'You have update your profile successfully.' );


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

        /*
                await this.http.post( this.url, imgData ).pipe( finalize( () => {
                  loading.dismiss();
                } )
                ).subscribe( async ( res: any ) => {
                  if ( res.status ) {
                    this.incrLen++;
                    // this.incrLen=this.incrLen;

                    // if ( entry.length>0 ) {
                    //   await this.deleteFileFromLocalStorage( imgEntry );
                    // }
                    await this.uploadImageData();
                    const data =res.detail[0];
                    this.setData( data );
                    alert( 'You have update your profile successfully.' );

                  } else {
                    this.presentToast( 'Profile data update error.' );
                  }
                } );*/






      }

    } else {
      if ( this.incrLen === this.arrLen ) {

        this.loginErr = {
          errStatus: true,
          msg: 'You have update your profile successfully.'
        };

      }
    }
  }

  /****:- delete uploaded image -:****/
  async deleteImage( index, imgEntry ) {

    const prompt =await this.alertCtrl.create( {
      header: 'Are you sure want to delete ?',
      // message: this.address,
      buttons: [
        {
          text: 'No',
          role: 'cancel',
          cssClass: 'secondary',
          handler: data => { }
        },
        {
          text: 'Yes',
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
        // this.presentToast( 'File removed.' );
      }, err => alert( 'local file delete error :' + JSON.stringify( err ) ) );
    }, err => alert( 'storage file error: ' + JSON.stringify( err ) ) );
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
    console.log( this.fullData );
  }


  checkEmptyValue() {
    let count =0;
    this.fullData.map( ( e, i ) => {
      if ( !e.first_name||!e.last_name || !e.address ) {
        count++;
      }
    } );

    if ( count > 0 ) {
      this.validateSubmitBtn = true;
    } else {
      this.validateSubmitBtn = false;
    }
  }

  setData( data ) {
    localStorage.setItem( 'userInfo', JSON.stringify( data ) );
    this.events.publishSomeData( data );
  }
}
