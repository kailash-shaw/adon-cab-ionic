import {
  Component,
  OnInit
} from '@angular/core';
import {
  AlertController,
  ModalController
} from '@ionic/angular';

import { ImageViewerComponent } from '../shared/components/image-viewer/image-viewer.component';
import { Router, ActivatedRoute } from '@angular/router';

import { ApiService } from '../services/api.service';

@Component( {
  selector: 'app-task-detail',
  templateUrl: './task-detail.page.html',
  styleUrls: ['./task-detail.page.scss'],
} )
export class TaskDetailPage implements OnInit {

  res: any;

  taskDetailUrl: any = 'campaign-list';
  fileListUrl: any = 'campaign-history';

  taskId: any;


  jobDetail: any;


  fullData: any;

  userInfo: any;

  sync: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    public alertCtrl: AlertController,
    public modalController: ModalController,
    private api: ApiService,
    private route: Router,
  ) { }

  async ngOnInit() {
    await this.load();
  }

  async load() {
    this.taskId = this.activatedRoute.snapshot.paramMap.get( 'task_id' );

    this.userInfo = JSON.parse( localStorage.getItem( 'userInfo' ) );


    this.fullData = [];

    await this.getJobDetail();
    await this.listData();
  }


  async getJobDetail() {
    await this.api.authApiGetData( `${this.taskDetailUrl}/${this.taskId}`, true ).then( async ( res: any ) => {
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

  async picZoom( src: string, note: string ) {
    const modal = await this.modalController.create( {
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


  async getJobsList() {
    await this.api.authApiGetData( `${this.fileListUrl}/${this.taskId}`, true ).then( async ( res: any ) => {
      console.log( 'resres', res );
      this.fullData = await res.campaginFileList;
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


  async listData() {
    await this.getJobsList();
  }

}
